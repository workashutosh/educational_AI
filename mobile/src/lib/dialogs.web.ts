/** Browser preview only: React Native's Alert does nothing on web. */
export function confirm(title: string, message: string, _action: string): Promise<boolean> {
  return Promise.resolve(window.confirm(`${title}\n\n${message}`))
}
