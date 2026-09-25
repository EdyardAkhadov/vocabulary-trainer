export function activeSection(path: string): 'home' | 'library' | 'practice' | 'profile' {
  if (path === '/app/practice' || path === '/app/review' || /\/(cards|test)$/.test(path))
    return 'practice';
  if (
    path === '/app/account' ||
    path === '/app/settings' ||
    path === '/app/rewards' ||
    path === '/app/progress'
  )
    return 'profile';
  if (
    path === '/app/library' ||
    path === '/app/catalog' ||
    path.startsWith('/app/pair/') ||
    path === '/app/dictionary' ||
    path.startsWith('/app/word/') ||
    path === '/app/quick-add'
  )
    return 'library';
  return 'home';
}
