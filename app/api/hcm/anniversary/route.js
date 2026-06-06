import { parseSimulation } from "@/lib/hcm/parseSimulation";
import { requireFields } from "@/lib/hcm/validators";
import { applyAnniversaryBonus } from "@/lib/mocks/hcmService";
import { errorResponse, jsonResponse } from "@/lib/utils/http";

export async function POST(request) {
  try {
    const body = await request.json();
    requireFields(body, ["employeeId", "locationId"]);
    const result = await applyAnniversaryBonus({
      employeeId: body.employeeId,
      locationId: body.locationId,
      effectiveDate: body.effectiveDate,
      simulation: parseSimulation(body.simulation),
    });

    return jsonResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
