import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "./apiError";
import { AxiosError } from "axios";

describe("getApiErrorMessage", () => {
  it("extracts error from axios response", () => {
    const error = new AxiosError("Request failed");
    error.response = {
      data: { error: "Invalid credentials" },
      status: 401,
      statusText: "Unauthorized",
      headers: {},
      config: {} as never,
    };

    expect(getApiErrorMessage(error, "fallback")).toBe("Invalid credentials");
  });

  it("returns fallback for unknown errors", () => {
    expect(getApiErrorMessage(null, "Something went wrong")).toBe(
      "Something went wrong",
    );
  });
});
