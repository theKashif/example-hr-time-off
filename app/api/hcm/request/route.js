import { parseSimulation } from "@/lib/hcm/parseSimulation";
import { requireFields } from "@/lib/hcm/validators";
import { createRequest, getRequests } from "@/lib/mocks/hcmService";
import { errorResponse, jsonResponse } from "@/lib/utils/http";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get("employeeId") ?? undefined;
    const managerId = searchParams.get("managerId") ?? undefined;
    const status = searchParams.get("status") ?? undefined;

    if (!employeeId && !managerId) {
      return jsonResponse(
        {
          error: {
            code: "INVALID_QUERY",
            message: "employeeId or managerId is required",
          },
        },
        400
      );
    }

    const result = await getRequests({ employeeId, managerId, status });
    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    requireFields(body, [
      "mutationId",
      "employeeId",
      "locationId",
      "hours",
      "type",
      "startDate",
      "endDate",
      "reason",
    ]);

    const result = await createRequest({
      mutationId: body.mutationId,
      employeeId: body.employeeId,
      locationId: body.locationId,
      hours: body.hours,
      type: body.type,
      startDate: body.startDate,
      endDate: body.endDate,
      reason: body.reason,
      simulation: parseSimulation(body.simulation),
    });

    return jsonResponse(result, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
