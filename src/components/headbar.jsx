"use client";

/* Next */
import { usePathname } from 'next/navigation';
import { useData } from '../context/dataProvider';
import Link from 'next/link';

/** @param {{ name: string, tagline: string }} props */
export default function HeadBar({ name, tagline }) {

    /* Router */
    const pathname = usePathname();
    const { allProjectList } = useData();

    /* Project for the current route (if any) */
    const project = allProjectList.find(p => pathname.includes(p.id));
    const currentProject = project ? project.name : null;
    const role = project ? project.role : null;
    const descript = project ? project.description : null;

    return (
        <div className={`fixed flex justify-between top-0 left-0 pt-4 px-6 z-40 ${ pathname === '/' ? 'pb-0' : 'pb-4 bg-black/20 backdrop-blur-sm w-full'}`}>
            {/* Title */}
            <Link href="/" className=''>
                <span className='flex gap-2'>
                    <h1 className={`text-2xl sm:text-4xl font-bold whitespace-nowrap drop-shadow-sm ${pathname === '/' ? 'block':'hidden'}`}>{name}</h1>
                    <h2 className='text-2xl sm:text-4xl font-bold whitespace-nowrap drop-shadow-sm'>{currentProject}</h2>
                </span>
                <p className='text-sm sm:text-sm mt-0 tracking-wide whitespace-nowrap drop-shadow-sm'>
                    {role ? role + ' for ' + descript : tagline}
                </p>
            </Link>
            {/* Close [return on main page] button. Shows only not on main page. */}
            {pathname !== "/" && (
                <Link href="/">
                    <button className="group inline-flex gap-1 items-center py-0 translate-y-0.5">
                        {/*<span className='group-hover:scale-105 origin-right text-sm transition-transform duration-200'>Close</span>*/}
                        <svg className="group-hover:scale-125 h-7 sm:h-8 transition-transform duration-200"
                            fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"></path>
                        </svg>
                    </button>
                </Link>
            )}
        </div>
    )
}