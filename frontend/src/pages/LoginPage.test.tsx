import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { LoginPage } from "./LoginPage";
import { AuthProvider } from "../context/AuthContext";

describe("LoginPage", () => {
  it("renders sign-in form with demo credentials prefilled", () => {
    const queryClient = new QueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toHaveValue("admin@example.com");
    expect(screen.getByLabelText(/password/i)).toHaveValue("password");
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });
});
