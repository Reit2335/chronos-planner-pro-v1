/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export async function parseQuickEntry(input: string) {
  try {
    const response = await fetch("/api/parse-task", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ input }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to parse task via server");
    }

    return await response.json();
  } catch (error) {
    console.error("Error parsing quick entry:", error);
    return null;
  }
}
