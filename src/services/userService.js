import { AppError } from "./utils/AppError.js";
import { jsonUsersStore } from "../db/createJsonStore.js";
import { revokeAllUserSessions } from "./authServices.js";

export async function getUser(criteria) {
  if (!criteria || typeof criteria !== 'object') return null;

  const entries = Object.entries(criteria);
  if (entries.length === 0) return null;

  const users = await jsonUsersStore.getStore();
  const user = users.find(u => entries.every(([key, value]) => u[key] === value));

  return user || null;
}

export async function createRegisteredUser(newUser) {
  await jsonUsersStore.mutate((users) => {
    const isExists = users.some(user => user.username === newUser.username);

    if (isExists) {
      throw AppError.conflict("Пользователь с таким именем уже существует", 'CONFLICT');
    }

    users.push(newUser);
    return users;
  });
}

export async function patchUser(userId, updates) {
  let patchedUser = null;

  // Отфильтровать случайные ключи с undefined
  const cleanUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key, value]) => value !== undefined)
  );

  await jsonUsersStore.mutate((users) => {
    const targetUser = users.find(u => u.id === userId);

    if (!targetUser) {
      throw AppError.notFound("Пользователь не найден", 'NOT_FOUND');
    }

    Object.assign(targetUser, cleanUpdates);
    targetUser.updatedAt = new Date().toISOString();

    patchedUser = targetUser;
    return users;
  });

  return patchedUser;
}

export async function deleteUser(removableUserId) {
  await jsonUsersStore.mutate((users) => {
    const targetUserIndex = users.findIndex(user => user.id === removableUserId);

    if (targetUserIndex === -1) {
      throw AppError.notFound("Пользователь не найден", 'NOT_FOUND');
    }

    users.splice(targetUserIndex, 1);
    return users;
  });

  await revokeAllUserSessions(removableUserId);
}