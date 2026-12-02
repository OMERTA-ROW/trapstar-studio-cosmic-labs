export function assertOwnerRole(isOwner: unknown): asserts isOwner is true {
  if (isOwner !== true) {
    throw new Response("Owner authorization required.", { status: 403 });
  }
}
