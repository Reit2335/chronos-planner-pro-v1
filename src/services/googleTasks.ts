/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getAccessToken } from "../lib/firebase";

export interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
}

export const fetchGoogleTasks = async (): Promise<GoogleTask[]> => {
  const token = await getAccessToken();
  if (!token) throw new Error("No access token");

  const response = await fetch("https://www.googleapis.com/tasks/v1/lists/@default/tasks", {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Failed to fetch tasks");
  }

  const data = await response.json();
  return data.items || [];
};

export const createGoogleTask = async (task: { title: string; notes?: string; due?: string }) => {
  const token = await getAccessToken();
  if (!token) throw new Error("No access token");

  const response = await fetch("https://www.googleapis.com/tasks/v1/lists/@default/tasks", {
    method: "POST",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Failed to create task");
  }

  return response.json();
};

export const patchGoogleTask = async (taskId: string, patch: Partial<GoogleTask>) => {
  const token = await getAccessToken();
  if (!token) throw new Error("No access token");

  const response = await fetch(`https://www.googleapis.com/tasks/v1/lists/@default/tasks/${taskId}`, {
    method: "PATCH",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(patch),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Failed to patch task");
  }

  return response.json();
};
