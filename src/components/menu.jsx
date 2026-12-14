"use client";

/* Hooks */
import { useData } from '../context/dataProvider.jsx';
import { useRef, useState, useEffect } from 'react';
/* Next */
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
/* Framer Motion */
import { useAnimate, useReducedMotion, motion } from "framer-motion"
/* Components */
import CoverImage from './coverImage';

function MenuItem({
        project, //project data {name, id, type, videoUrl}
        coord, //array of coordinates of the menu item [width, height]
        i, //index of the menu item
        coverSize, //average distance between menu items
        menuSize,
    }) {

    const {
        menuIsChaotic, //is menu chaotic
    } = useData();

    const [scope, animate] = useAnimate() //animate menu item
    const reduceMotion = useReducedMotion();
    const duration = reduceMotion ? 0 : 0.4;

    // Chaos-mode tile box. Coordinates are in 1/20 px units (see lloydsAlgorithm call in dataProvider.jsx).
    // Clamp so the tile stays inside the menu area instead of running off the right/bottom edge.
    const tileWidth = coverSize * 20 * 1.25;
    const tileHeight = tileWidth * 0.75;
    const clamp = (v, max) => Math.max(0, Math.min(v, Math.max(0, max)));
    // Position with transforms (x/y) so moving tiles doesn't trigger layout; only the size morphs.
    const chaosBox = {
        x: clamp(coord[0] * 20 - coverSize * 20 / 2, menuSize.width - tileWidth),
        y: clamp(coord[1] * 20 - coverSize * 20 / 2, menuSize.height - tileHeight),
        width: tileWidth,
        height: tileHeight,
    };
    const listBox = { x: 0, y: i * 32 + 8, width: menuSize.width, height: 22 };
    
    {/* animate menu item */}
    useEffect(() => {
        if (scope.current) {
            if (menuIsChaotic) {
                animate([
                    [scope.current, chaosBox, { duration }],
                    [".project_header", { paddingLeft: '4px', top : '4px' , opacity: 0 }, { duration, at: 0 }],
                    [".about_header", { opacity: 0 , paddingLeft: '4px', top : '4px' }, { duration: 0, at: 0 }],
                ])
            }
            else {
                animate([
                    [scope.current, listBox, { duration, at: 0 }],
                    [".project_header", { paddingLeft: '40px' , top: '2px', opacity: 1 }, { duration, at: 0 }],
                    [".about_header", { opacity: 1 , paddingLeft: '40px', top : '1px' }, { duration: 0, at: duration ? 0.5 : 0 }],
                ])
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [menuIsChaotic, coord, menuSize.width, menuSize.height, reduceMotion]);

    return (
        <motion.div
            id={project.id}
            ref={scope}
            style={{ left: 0, top: 0 }}
            className={`flex absolute text-sm sm:text-base z-0 transition-[scale] duration-300 hover:z-10 motion-safe:hover:scale-105 ${menuIsChaotic ? 'origin-center' : 'origin-left'}`}
            //set the origianl position to avoid jiggin on load
            initial={
                menuIsChaotic ? chaosBox : listBox
            }
        >
            {/* work project */}
            {project.type === 'project' &&
                <>
                    <div className='h-full aspect-4/3 rounded-sm overflow-hidden box-content shadow-lg'>
                        <CoverImage project={project} variant="menu" />
                    </div>
                    <Link href={`/projects/${project.id}/`} aria-label={project.name} className='absolute w-full h-full z-10 top-0 left-0' />
                    <div className='project_header absolute w-full flex flex-1'
                        style={{ top: 0, paddingLeft: '40px' }}
                    >
                        <p className='drop-shadow-sm w-full flex whitespace-nowrap px-2 items-center'>
                            {project.name}
                            {/*
                            <div className='mx-2 w-full max-w-lg overflow-hidden'>
                                <motion.div
                                    className='mx-2 w-full'
                                    animate={{ translateX: ['-100%', '100%'] }}
                                    transition={{
                                        duration: 30,
                                        ease: 'linear',
                                        repeat: Infinity,
                                        repeatType: 'loop',
                                    }}
                                >
                                    {project.role + " for " + project.description + " ✸ "} {project.role + " for " + project.description + " "}
                                </motion.div>
                            </div>
                                */}
                        </p>
                    </div>
                </>
            }
            {/* about page*/}
            {project.type === 'personal' && project.id === 'about' &&
                <>
                    <div className='absolute h-full aspect-video left-0'>
                        <Image src="/anya_logo_transparent.svg" alt="" fill={true} className='object-fill scale-75 origin-center' />
                    </div>
                    <motion.div
                        className='absolute h-full aspect-video left-0'
                        animate={reduceMotion ? undefined : { rotate: 360 }}
                        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                    >
                        <Image src="/eat-design-sleep-repeat.svg" alt="" fill={true} className='object-fill' />
                    </motion.div>
                    <Link href={"/about/"} aria-label="About" className='absolute w-full h-full z-10 top-0 left-0' />
                    <div className='about_header absolute w-full flex flex-1'
                        style={{ top: 0, paddingLeft: '40px' }}
                    >
                        <p className=' drop-shadow-sm w-full absolute whitespace-nowrap px-2'
                            style={{ top: 0 }}
                        >
                            About
                        </p>
                    </div>
                </>
            }
        </motion.div>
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

    /* Recalculate poisition of the menu items when screen size is changes */
    useEffect(() => {
        function handleResize() {
            if (menuRef.current) {
                const width = menuRef.current.offsetWidth;
                const height = menuRef.current.offsetHeight;
                setMenuSize({ width, height });
                updateCoords(width, height);
            }
        }
        handleResize();
        const resizeObserver = new ResizeObserver(handleResize);
        //obzerve the screen size changes
        if (menuRef.current) {
            resizeObserver.observe(menuRef.current);
        }
        return () => {
            if (menuRef.current) {
                // eslint-disable-next-line react-hooks/exhaustive-deps
                resizeObserver.unobserve(menuRef.current);
            }
        };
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