import { buildAuthorizationMatrix } from "../guards/authorization-policy.registry";
import {
  SYNTHETIC_BOOKMARK_USER,
  SYNTHETIC_VALID_BOOKMARK_REQUEST,
} from "../../../test/fixtures/saved-query-bookmark.fixtures";
import { SavedQueryBookmarkController } from "./saved-query-bookmark.controller";
import type { SavedQueryBookmarkService } from "./saved-query-bookmark.service";

describe("SavedQueryBookmarkController", () => {
  it("declares explicit authenticated user authorization policies on all routes", () => {
    const matrix = buildAuthorizationMatrix([SavedQueryBookmarkController]);
    expect(matrix).toEqual([
      expect.objectContaining({
        controller: "SavedQueryBookmarkController",
        method: "issue",
        path: "/bookmarks/queries/",
        httpMethod: "POST",
        policy: { access: "authenticated", ownership: "user", roles: [] },
      }),
      expect.objectContaining({
        controller: "SavedQueryBookmarkController",
        method: "resume",
        path: "/bookmarks/queries/resume",
        httpMethod: "POST",
        policy: { access: "authenticated", ownership: "user", roles: [] },
      }),
      expect.objectContaining({
        controller: "SavedQueryBookmarkController",
        method: "revoke",
        path: "/bookmarks/queries/:bookmarkId",
        httpMethod: "DELETE",
        policy: { access: "authenticated", ownership: "user", roles: [] },
      }),
    ]);
  });

  it("delegates issue, resume, and revoke to SavedQueryBookmarkService", async () => {
    const service = {
      issueBookmark: jest.fn().mockReturnValue({ bookmarkId: "sqb_1" }),
      resumeBookmark: jest.fn().mockResolvedValue({ resumed: true }),
      revokeBookmark: jest.fn().mockReturnValue({ revoked: true }),
    } as unknown as SavedQueryBookmarkService;

    const controller = new SavedQueryBookmarkController(service);

    controller.issue(SYNTHETIC_BOOKMARK_USER, SYNTHETIC_VALID_BOOKMARK_REQUEST);
    expect(service.issueBookmark).toHaveBeenCalledWith(
      SYNTHETIC_BOOKMARK_USER,
      SYNTHETIC_VALID_BOOKMARK_REQUEST,
    );

    const resumeDto = {
      token: "synthetic-token-value-1234567890",
      expectedResource: "proofs",
      expectedResourceVersion: "v1",
      expectedNetwork: "testnet",
    };
    await controller.resume(SYNTHETIC_BOOKMARK_USER, resumeDto);
    expect(service.resumeBookmark).toHaveBeenCalledWith(
      SYNTHETIC_BOOKMARK_USER,
      resumeDto,
    );

    controller.revoke(SYNTHETIC_BOOKMARK_USER, "sqb_1");
    expect(service.revokeBookmark).toHaveBeenCalledWith(
      SYNTHETIC_BOOKMARK_USER,
      "sqb_1",
    );
  });
});
