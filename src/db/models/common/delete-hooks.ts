export const isSoftDeleteUpdate = (update: unknown): boolean => {
    const payload = update as { isDeleted?: boolean; $set?: { isDeleted?: boolean } };
    return payload?.isDeleted === true || payload?.$set?.isDeleted === true;
};

export const getSoftDeletedAt = (update: unknown): Date => {
    const payload = update as { deletedAt?: Date | string; $set?: { deletedAt?: Date | string } };
    const deletedAt = payload?.deletedAt || payload?.$set?.deletedAt;
    return deletedAt ? new Date(deletedAt) : new Date();
};
