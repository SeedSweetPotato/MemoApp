import { useCallback, useEffect, useRef } from 'react';
import { debounce } from '@/lib/utils/debounce';

/**
 * value 가 바뀌면 wait ms 후 saver 호출. 컴포넌트 언마운트 시 cancel.
 * 첫 마운트 시에는 호출하지 않음(서버에서 받아온 초깃값을 다시 저장하는 무한 루프 방지).
 */
export function useDebouncedSave<T>(
  value: T,
  saver: (val: T) => void | Promise<void>,
  wait = 1500,
) {
  const saverRef = useRef(saver);
  saverRef.current = saver;

  const debouncedRef = useRef(
    debounce((val: T) => {
      void saverRef.current(val);
    }, wait),
  );

  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    debouncedRef.current(value);
  }, [value]);

  // 언마운트 시: pending 변경이 있다면 즉시 저장. 파일 전환 시 컴포넌트가 key 로 다시 만들어지면
  // 이전 saver(이전 file 클로저)로 마지막 변경이 안전하게 기록된다.
  useEffect(() => {
    const fn = debouncedRef.current;
    return () => {
      fn.flush();
    };
  }, []);

  const flushNow = useCallback(() => {
    debouncedRef.current.flush();
  }, []);

  return { flushNow };
}
