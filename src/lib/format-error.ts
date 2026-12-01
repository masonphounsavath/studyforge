type TRPCLikeError = {
  message: string;
  data?: { zodError?: { message: string }[] | null } | null;
};

/** Human-readable message for a tRPC error, preferring the first Zod issue. */
export function formatError(error: TRPCLikeError | null | undefined) {
  if (!error) return null;
  return error.data?.zodError?.[0]?.message ?? error.message;
}
