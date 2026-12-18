import { buildAuthorizationMatrix } from "../common/guards/authorization-policy.registry";
import {
  buildSyntheticValidBatch,
  SYNTHETIC_USER,
} from "../../test/fixtures/proof-batch-import.fixtures";
import { ProofBatchImportController } from "./proof-batch-import.controller";
import type { ProofBatchImportService } from "./proof-batch-import.service";

describe("ProofBatchImportController", () => {
  it("declares explicit authenticated organization authorization policies on all routes", () => {
    const matrix = buildAuthorizationMatrix([ProofBatchImportController]);
    expect(matrix).toEqual([
      expect.objectContaining({
        controller: "ProofBatchImportController",
        method: "dryRun",
        path: "/imports/proof-batches/dry-run",
        httpMethod: "POST",
        policy: {
          access: "authenticated",
          ownership: "organization",
          roles: [],
        },
      }),
      expect.objectContaining({
        controller: "ProofBatchImportController",
        method: "execute",
        path: "/imports/proof-batches/execute",
        httpMethod: "POST",
        policy: {
          access: "authenticated",
          ownership: "organization",
          roles: [],
        },
      }),
    ]);
  });

  it("delegates dryRun and execute to ProofBatchImportService", async () => {
    const service = {
      dryRun: jest.fn().mockResolvedValue({ dryRun: true, mutated: false, valid: true }),
      executeBatch: jest.fn().mockResolvedValue({ dryRun: false, mutated: true, status: "committed" }),
    } as unknown as ProofBatchImportService;

    const controller = new ProofBatchImportController(service);
    const dto = buildSyntheticValidBatch(1);

    await controller.dryRun(SYNTHETIC_USER, dto);
    expect(service.dryRun).toHaveBeenCalledWith(SYNTHETIC_USER, dto);

    const execDto = { ...dto, reviewedBatchHash: "a".repeat(64) };
    await controller.execute(SYNTHETIC_USER, execDto);
    expect(service.executeBatch).toHaveBeenCalledWith(SYNTHETIC_USER, execDto);
  });
});
