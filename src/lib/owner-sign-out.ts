type OwnerSignOutSteps = {
  cancelQueries: () => Promise<unknown>;
  clearQueries: () => void;
  signOut: () => Promise<{ error: unknown | null }>;
  navigateToSignIn: () => Promise<unknown> | unknown;
};

export async function performOwnerSignOut({
  cancelQueries,
  clearQueries,
  signOut,
  navigateToSignIn,
}: OwnerSignOutSteps) {
  await cancelQueries();
  clearQueries();
  const { error } = await signOut();
  if (error) throw error;
  await navigateToSignIn();
}
