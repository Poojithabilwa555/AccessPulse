import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RequireAdmin from "./RequireAdmin";
import RequireAuth from "./RequireAuth";

const authState = vi.hoisted(() => ({ current: null }));

vi.mock("./AuthContext", () => ({
  useAuth: () => authState.current,
}));

function renderProtectedRoutes() {
  return render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route
          path="/protected"
          element={
            <RequireAuth>
              <RequireAdmin><p>Admin content</p></RequireAdmin>
            </RequireAuth>
          }
        />
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/" element={<p>Reporter dashboard</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("route guards", () => {
  afterEach(() => {
    cleanup();
    authState.current = null;
  });

  it("redirects unauthenticated visitors to login after session loading", async () => {
    authState.current = {
      user: null,
      loading: false,
      sessionError: "",
      retrySessionCheck: vi.fn(),
    };

    renderProtectedRoutes();

    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("redirects signed-in non-admin users away from admin content", async () => {
    authState.current = {
      user: { id: "user-1", role: "user" },
      loading: false,
      sessionError: "",
      retrySessionCheck: vi.fn(),
    };

    renderProtectedRoutes();

    expect(await screen.findByText("Reporter dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Admin content")).not.toBeInTheDocument();
  });

  it("renders admin content for an authenticated administrator", () => {
    authState.current = {
      user: { id: "admin-1", role: "admin" },
      loading: false,
      sessionError: "",
      retrySessionCheck: vi.fn(),
    };

    renderProtectedRoutes();

    expect(screen.getByText("Admin content")).toBeInTheDocument();
  });
});
