import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PermissionRoute } from "./PermissionRoute";
import { AuthProvider } from "../context/AuthContext";

function renderPermissionRoute(permissions: string[]) {
  localStorage.setItem("token", "fake-token");
  localStorage.setItem(
    "user",
    JSON.stringify({
      id: "u1",
      name: "Test",
      email: "test@example.com",
      role: "EMPLOYEE",
      permissions,
    }),
  );

  return render(
    <AuthProvider>
      <MemoryRouter>
        <PermissionRoute permission="user:manage">
          <div>Admin panel</div>
        </PermissionRoute>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("PermissionRoute", () => {
  it("blocks users without required permission", () => {
    renderPermissionRoute(["okr:create"]);
    expect(screen.queryByText("Admin panel")).not.toBeInTheDocument();
  });

  it("allows users with required permission", () => {
    renderPermissionRoute(["user:manage"]);
    expect(screen.getByText("Admin panel")).toBeInTheDocument();
  });
});
