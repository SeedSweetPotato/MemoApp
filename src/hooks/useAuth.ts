// 로컬 전용 모드: 인증 없이 고정 user_id 로 동작.
// Dexie 의 user_id 필터를 그대로 유지하기 위한 stub.

const LOCAL_USER_ID = 'local';

export function useAuth() {
  return {
    user: { id: LOCAL_USER_ID, email: 'local' as string | undefined },
    loading: false,
  };
}
