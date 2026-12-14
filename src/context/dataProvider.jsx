"use client";

// Algorithms
import lloydsAlgorithm from "../algorithms/lloyds-algorithm";
import calculateAverageDistance from "../algorithms/calculate-average-distance";

// DataContext.js
import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

const ABOUT_ITEM = { name: "About", id: "about", type: "personal", role: "" };

/** Menu entries: the About tile first, then projects from Sanity (already sorted). */
const toMenuList = (projects) => [
  ABOUT_ITEM,
  ...projects.map((p) => ({
    name: p.title,
    id: p.slug,
    type: "project",
    role: p.role ?? "",
    description: p.description ?? "",
    cover: p.cover,
    coverVideoUrl: p.coverVideoUrl,
    coverVideoPreviewUrl: p.coverVideoPreviewUrl,
  })),
];

  /** @param {{ projects?: import("@/sanity/types").ProjectSummary[], allProjects?: import("@/sanity/types").ProjectSummary[], children: import("react").ReactNode }} props */
  export function DataProvider({ projects = [], allProjects = [], children }) {

    const [projectList, setProjectList] = useState(() => toMenuList(projects));
    // Every project (incl. ones hidden from the menu) — used by the header to title the current page.
    const [allProjectList] = useState(() => toMenuList(allProjects));
    //const [currentProject, setCurrentProject] = useState(null); //Moved to headbar.jsx

    /* default menuIsChaotic is flase and userPreferMenuChaotic is true */
    /* On first render menuIsChaotic going to be true */
    const [menuIsChaotic, setMenuIsChaotic] = useState(true);
    const [userPreferMenuChaotic, setUserPreferMenuChaotic] = useState(true);

    const [coordsList, setCoordsList] = useState([]);
    const [coverSize, setCoverSize] = useState(0);

    useEffect(() => {
      updateCoords(0, 0);
    }, []);
  
    function updateCoords(width, height) {
      const n = projectList.length;
      //console.log(width, height);
      /* [size x, size y, numDots, amount of passes] */
      const newCoords = lloydsAlgorithm(width / 20, height / 20, n, 2);
      const averageDistance = calculateAverageDistance(newCoords);
      
      setCoordsList(newCoords);
      setCoverSize(averageDistance);
    }
  
    const toggleMenuIsChaotic = () => {
      setMenuIsChaotic(!menuIsChaotic);
    };
  
    const contextValue = {
      projectList, setProjectList,
      allProjectList,
      menuIsChaotic, toggleMenuIsChaotic, setMenuIsChaotic,
      userPreferMenuChaotic, setUserPreferMenuChaotic,
      //currentProject, setCurrentProject, Moved to headbar.jsx
      coordsList, updateCoords,
      coverSize,
    };
  
    return (
      <DataContext.Provider value={contextValue}>
        {children}
      </DataContext.Provider>
    );
  }
  
  export function useData() {
    return useContext(DataContext);
  }