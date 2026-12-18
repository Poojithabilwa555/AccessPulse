import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAuth, AuthProvider } from "./AuthContext";
import * as authApi from "../api/auth";

vi.mock("../api/auth", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

function SessionProbe() {
  const { user, token, loading, signOut } = useAuth();
  if (loading) return <p>Loading session</p>;
  return (
    <div>
      <p>{user?.name || "Signed out"}</p>
      <p>{token || "No token"}</p>
      <button onClick={signOut}>Sign out</button>
    </div>
  );
}

describe("AuthProvider", () => {
  afterEach(() => {
    cleanup();
    sessionStorage.clear();
  });

  it("restores a saved session by validating its token", async () => {
    sessionStorage.setItem("accesspulse-token", "saved-token");
    authApi.getCurrentUser.mockResolvedValue({
      user: { id: "user-1", name: "Reporter" },
    });

    render(
      <AuthProvider>
        <SessionProbe />
      </AuthProvider>,
    );

    expect(await screen.findByText("Reporter")).toBeInTheDocument();
    expect(screen.getByText("saved-token")).toBeInTheDocument();
    expect(authApi.getCurrentUser).toHaveBeenCalledWith("saved-token");
  });

  it("clears the stored session on logout", async () => {
    sessionStorage.setItem("accesspulse-token", "saved-token");
    authApi.getCurrentUser.mockResolvedValue({
      user: { id: "user-1", name: "Reporter" },
    });

    render(
      <AuthProvider>
        <SessionProbe />
      </AuthProvider>,
    );

    await screen.findByText("Reporter");
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(screen.getByText("Signed out")).toBeInTheDocument();
      expect(sessionStorage.getItem("accesspulse-token")).toBeNull();
    });
  });
});
