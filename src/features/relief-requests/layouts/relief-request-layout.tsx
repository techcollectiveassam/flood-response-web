import { Outlet } from 'react-router'

export function ReliefRequestLayout() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Outlet />
    </div>
  )
}
