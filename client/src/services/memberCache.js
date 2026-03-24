const MEMBERS_CACHE_KEY = 'orgchart_members_cache_v1';

export const getCachedMembers = () => {
  try {
    const raw = localStorage.getItem(MEMBERS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Unable to read members cache:', error);
    return [];
  }
};

export const setCachedMembers = (members) => {
  try {
    if (!Array.isArray(members)) return;
    localStorage.setItem(MEMBERS_CACHE_KEY, JSON.stringify(members));
  } catch (error) {
    console.warn('Unable to write members cache:', error);
  }
};
