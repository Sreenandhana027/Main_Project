import React from 'react'
// import preloader from '../images/preloadergif.png'

function AdminPreloader() {
  return (
    <div className="w-full h-screen flex flex-col justify-center items-center bg-[#0f0f11]">
      <div className="w-10 h-10 rounded-full border-4 border-zinc-800 border-t-violet-500 animate-spin" />
    </div>
  )
}

export default AdminPreloader
