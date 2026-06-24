import React from "react";
import styles from "./FileExplorer.module.css";

export default function SidebarDragHandle({ handleRef }) {
  return <div className={styles.sidebarDragHandle} ref={handleRef} />;
}
