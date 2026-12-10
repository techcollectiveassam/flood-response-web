import { Outlet } from 'react-router'

export function ReliefRequestLayout() {
  return (
    <div className="mx-auto w-full max-w-2xl lg:max-w-6xl">
      <Outlet />
    </div>
  )
}
