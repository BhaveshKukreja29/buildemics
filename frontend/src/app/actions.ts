"use server";

import { updateTag } from "next/cache";

// Expires cached public data so the next visit shows fresh content.
export async function refreshPublicPages() {
  updateTag("profiles");
}