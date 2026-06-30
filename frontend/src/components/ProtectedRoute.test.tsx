import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ProtectedRoute } from "./ProtectedRoute";
import { AuthProvider } from "../context/AuthContext";

function renderWithAuth(
  ui: React.ReactNode,
  options?: { token?: string | null },
) {
  if (options?.token) {
    localStorage.setItem("token", options.token);
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: "u1",
        name: "Test",
        email: "test@example.com",
        role: "EMPLOYEE",
        permissions: [],
      }),
    );
  } else {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe("ProtectedRoute", () => {
  it("redirects to login when no token", () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Secret</div>
      </ProtectedRoute>,
    );

    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });

  it("renders children when token exists", () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Secret</div>
      </ProtectedRoute>,
      { token: "fake-token" },
    );

    expect(screen.getByText("Secret")).toBeInTheDocument();
  });
});
