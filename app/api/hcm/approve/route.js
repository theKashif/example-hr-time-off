import { parseSimulation } from "@/lib/hcm/parseSimulation";
import { requireFields } from "@/lib/hcm/validators";
import { approveRequest } from "@/lib/mocks/hcmService";
import { errorResponse, jsonResponse } from "@/lib/utils/http";

export async function POST(request) {
  try {
    const body = await request.json();
    requireFields(body, ["requestId", "managerId"]);
    const result = await approveRequest({
      requestId: body.requestId,
      managerId: body.managerId,
      simulation: parseSimulation(body.simulation),
    });

    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
