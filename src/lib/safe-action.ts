import { createSafeActionClient } from "next-safe-action"

/**
 * Base safe action client for all server actions.
 * Provides consistent error handling and type safety.
 */
export const actionClient = createSafeActionClient({
  handleServerError(e) {
    // Log server errors for monitoring
    console.error("Server action error:", e.message)

    // Return a user-friendly message
    if (e instanceof Error) {
      return e.message
    }
    return "Ocorreu um erro inesperado. Tente novamente."
  },
})
