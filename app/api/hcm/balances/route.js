import { createHcmError } from "@/lib/errors/hcmErrors";
import { parseSimulation } from "@/lib/hcm/parseSimulation";
import { getBalances } from "@/lib/mocks/hcmService";
import { errorResponse, jsonResponse } from "@/lib/utils/http";

/**
 * @param {URLSearchParams} searchParams
 * @returns {{ employeeId: string, locationId: string }[]}
 */
function parsePairs(searchParams) {
  const rawPairs = searchParams.get("pairs");

  if (rawPairs) {
    try {
      return JSON.parse(rawPairs);
    } catch {
      throw createHcmError({
        code: "INVALID_QUERY",
        message: "pairs must be valid JSON",
        status: 400,
      });
    }
  }

  const employeeIds = searchParams.getAll("employeeId");
  const locationIds = searchParams.getAll("locationId");
  const count = Math.max(employeeIds.length, locationIds.length);

  return Array.from({ length: count }, (_, index) => ({
    employeeId: employeeIds[index],
    locationId: locationIds[index],
  })).filter((item) => item.employeeId && item.locationId);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const items = parsePairs(searchParams);

    if (!items.length) {
      return jsonResponse(
        {
          error: {
            code: "INVALID_QUERY",
            message:
              "Provide balance pairs via repeated employeeId/locationId params or a JSON pairs param",
          },
        },
        400
      );
    }

    const result = await getBalances({
      items,
      simulation: parseSimulation(searchParams),
    });

    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
