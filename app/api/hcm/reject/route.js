import { parseSimulation } from "@/lib/hcm/parseSimulation";
import { requireFields } from "@/lib/hcm/validators";
import { rejectRequest } from "@/lib/mocks/hcmService";
import { errorResponse, jsonResponse } from "@/lib/utils/http";

export async function POST(request) {
  try {
    const body = await request.json();
    requireFields(body, ["requestId", "managerId"]);
    const result = await rejectRequest({
      requestId: body.requestId,
      managerId: body.managerId,
      reason: body.reason,
      simulation: parseSimulation(body.simulation),
    });

    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
