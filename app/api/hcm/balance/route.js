import { parseSimulation } from "@/lib/hcm/parseSimulation";
import { getBalance } from "@/lib/mocks/hcmService";
import { errorResponse, jsonResponse } from "@/lib/utils/http";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get("employeeId");
    const locationId = searchParams.get("locationId");

    if (!employeeId || !locationId) {
      return jsonResponse(
        {
          error: {
            code: "INVALID_QUERY",
            message: "employeeId and locationId are required",
          },
        },
        400
      );
    }

    const result = await getBalance({
      employeeId,
      locationId,
      simulation: parseSimulation(searchParams),
    });

    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
