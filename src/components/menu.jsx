"use client";

/* Hooks */
import { useData } from '../context/dataProvider.jsx';
import { useRef, useState, useEffect } from 'react';
/* Next */
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
/* Components */
import CoverImage from './coverImage';

function MenuItem({
        project, //project data {name, id, type, ...}
        coord, //tile centre from lloydsAlgorithm, in 1/20 px units
        i, //index of the menu item
        coverSize, //average distance between menu items (1/20 px units)
        menuSize, //size of the menu area {width, height}
    }) {

    const { menuIsChaotic } = useData();

    // Chaos-mode tile box, clamped so the tile stays inside the menu area.
    const tileWidth = coverSize * 20 * 1.25;
    const tileHeight = tileWidth * 0.75;
    const clamp = (v, max) => Math.max(0, Math.min(v, Math.max(0, max)));
    const box = menuIsChaotic
        ? {
            x: clamp(coord[0] * 20 - coverSize * 20 / 2, menuSize.width - tileWidth),
            y: clamp(coord[1] * 20 - coverSize * 20 / 2, menuSize.height - tileHeight),
            width: tileWidth,
            height: tileHeight,
        }
        : { x: 0, y: i * 32 + 8, width: menuSize.width, height: 22 };

    // Plain CSS transitions (position via transform, size morphs); disabled for reduced motion.
    const ease = 'cubic-bezier(0.25, 0.1, 0.25, 1)';
    const tileStyle = {
        left: 0,
        top: 0,
        width: box.width,
        height: box.height,
        transform: `translate(${box.x}px, ${box.y}px)`,
        transition: `transform 0.4s ${ease}, width 0.4s ${ease}, height 0.4s ${ease}, scale 0.3s`,
    };
    const headerStyle = menuIsChaotic
        ? { top: 4, paddingLeft: 4, opacity: 0, transition: `top 0.4s ${ease}, padding 0.4s ${ease}, opacity 0.4s ${ease}` }
        : { top: 2, paddingLeft: 40, opacity: 1, transition: `top 0.4s ${ease}, padding 0.4s ${ease}, opacity 0.4s ${ease}` };
    // "About" label: hides instantly, reappears once the list has settled.
    const aboutHeaderStyle = menuIsChaotic
        ? { top: 4, paddingLeft: 4, opacity: 0 }
        : { top: 1, paddingLeft: 40, opacity: 1, transition: 'opacity 0s 0.5s' };

    return (
        <div
            id={project.id}
            style={tileStyle}
            className={`flex absolute text-sm sm:text-base z-0 hover:z-10 motion-safe:hover:scale-105 motion-reduce:transition-none! ${menuIsChaotic ? 'origin-center' : 'origin-left'}`}
        >
            {/* work project */}
            {project.type === 'project' &&
                <>
                    <div className='h-full aspect-4/3 rounded-sm overflow-hidden box-content shadow-lg'>
                        <CoverImage project={project} variant="menu" />
                    </div>
                    <Link href={`/projects/${project.id}/`} aria-label={project.name} className='absolute w-full h-full z-10 top-0 left-0' />
                    <div className='absolute w-full flex flex-1 motion-reduce:transition-none!' style={headerStyle}>
                        <p className='drop-shadow-sm w-full flex whitespace-nowrap px-2 items-center'>
                            {project.name}
                        </p>
                    </div>
                </>
            }
            {/* about page */}
            {project.type === 'personal' && project.id === 'about' &&
                <>
                    <div className='absolute h-full aspect-video left-0'>
                        <Image src="/anya_logo_transparent.svg" alt="" fill={true} className='object-fill scale-75 origin-center' />
                    </div>
                    <div className='absolute h-full aspect-video left-0 animate-[spin_40s_linear_infinite] motion-reduce:animate-none'>
                        <Image src="/eat-design-sleep-repeat.svg" alt="" fill={true} className='object-fill' />
                    </div>
                    <Link href={"/about/"} aria-label="About" className='absolute w-full h-full z-10 top-0 left-0' />
                    <div className='absolute w-full flex flex-1' style={aboutHeaderStyle}>
                        <p className='drop-shadow-sm w-full absolute whitespace-nowrap px-2' style={{ top: 0 }}>
                            About
                        </p>
                    </div>
                </>
            }
        </div>
    )
}

/* Menu */

export default function Menu() {

    const menuRef = useRef(null);

    const [menuSize, setMenuSize] = useState({ width: 0, height: 0 }); //size of the menuRef div {width, height}

    /* Hooks */
    const {
        projectList, //list of projects
        /* Menu Chaotic */
        menuIsChaotic,
        setUserPreferMenuChaotic,
        toggleMenuIsChaotic,
        /* Menu Items */
        coverSize, //average distance between menu items
        coordsList, //list of coordinates for each menu item
        updateCoords, //update the coordinates of the menu items
    } = useData();

    /* Lay the tiles out for the menu area's size; again only when that size actually changes. */
    useEffect(() => {
        const el = menuRef.current;
        if (!el) return;
        let last = '';
        const handleResize = () => {
            const width = el.offsetWidth;
            const height = el.offsetHeight;
            const key = `${width}x${height}`;
            if (key === last) return;
            last = key;
            setMenuSize({ width, height });
            updateCoords(width, height);
        };
        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(el); // fires once immediately
        return () => resizeObserver.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <>
            <div className={`fixed flex gap-5 bottom-4 left-6 z-20`}>
                {/* Balance/Chaos toggle. Shows only on main page */}<button
                    className='p-2 -m-2'
                    aria-label={menuIsChaotic ? 'Show projects as a list' : 'Scatter projects'}
                    onClick={() => {
                        toggleMenuIsChaotic();
                        setUserPreferMenuChaotic(prevState => !prevState);
                    }} >
                    {menuIsChaotic ?
                        <div className='flex gap-1 items-center'>
                            <svg
                                className="hover:scale-110 transition-all duration-200 drop-shadow-sm h-5 sm:h-6"
                                viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 27V34.6667H79.8V27H20ZM20 46.1668V53.8334H79.8V46.1668H20ZM20 65.3333V73H79.8V65.3333H20Z" />
                            </svg>
                            {/*<span className='text-sm'>Balance</span>*/}
                        </div>
                        :
                        <div className='flex gap-1 items-center'>
                            <svg
                                className="hover:scale-110 transition-all duration-200 drop-shadow-sm h-5 sm:h-6"
                                viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M28.7834 23.9231H38.2821V17H17V38.2821H23.9231V28.7834L42.5333 47.3937L47.3937 42.5333L28.7834 23.9231ZM57.4667 47.3937L52.6063 42.5333L71.2166 23.9231H61.718V17H83V38.2821H76.0769V28.7834L57.4667 47.3937ZM71.2166 76.0769L52.6063 57.4667L57.4667 52.6063L76.0769 71.2166V61.718H83V83H61.718V76.0769H71.2166ZM42.5333 52.6063L47.3937 57.4667L28.7834 76.0769H38.2821V83H17V61.718H23.9231V71.2166L42.5333 52.6063Z" />
                            </svg>
                            {/*<span className='text-sm'>Chaos</span>*/}
                        </div>
                    }
                </button>
                {/* Refresh button. Shows only on main page when menu is chaoitic */}
                {menuIsChaotic && (
                    <button
                        className='p-2 -m-2'
                        aria-label='Shuffle projects'
                        onClick={() => updateCoords(menuRef.current.offsetWidth, menuRef.current.offsetHeight)}
                    >
                        <svg
                            className="hover:scale-110 transition-all duration-200 drop-shadow-sm h-5 sm:h-6"
                             viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" clipRule="evenodd" d="M24.7174 56.8887L25.0013 57.8385C27.8067 67.2221 36.5876 76.7249 49.6432 76.7249C65.0174 76.7249 75.3432 63.4491 75.3432 51.0249C75.3432 38.6007 65.0174 25.3249 49.6432 25.3249C41.4437 25.3249 34.7272 29.5141 30.4779 33.992L42.8182 33.8105L42.9681 39.8097L20.8279 40.1402L21.1584 18L27.1591 18.15L26.985 28.9443C32.2162 23.759 40.0559 19.3249 49.6432 19.3249C68.6697 19.3249 81.3432 35.7499 81.3432 51.0249C81.3432 66.3023 68.5676 82.7249 49.6432 82.7249C33.401 82.7249 22.679 71.03 19.284 59.5076L19 58.5438L24.7174 56.8887Z" />
                        </svg>
                    </button>
                )}

            </div>
            {/* Menu */}
            <div ref={menuRef} className={`flex flex-1 relative `}>
             {coordsList && coordsList.length > 0 
                    ? projectList.map((project, i) => (
                        <MenuItem
                            key={project.id}
                            i={i}
                            project={project}
                            coord={coordsList[i]}
                            menuSize={menuSize} //size of the menuRef div {width, height}
                            coverSize={coverSize}
                        />
                    ))
                    : (
                        // Server-rendered before the layout is measured: real links for crawlers and no-JS
                        // visitors, kept invisible so the tiles don't flash a list on load.
                        <nav aria-label="Projects" className='opacity-0'>
                            <ul>
                                {projectList.map((project) => (
                                    <li key={project.id}>
                                        <Link href={project.id === 'about' ? '/about/' : `/projects/${project.id}/`}>{project.name}</Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}
            </div>
        </>
    );
}