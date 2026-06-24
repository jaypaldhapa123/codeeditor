import React, { useState } from "react";
import { X } from "lucide-react";
import { getFileType } from "../../config/fileTypes.js";
import { getBaseName } from "../../utils/fileSystem.js";
import styles from "./TabBar.module.css";

export default function TabBar({
  openTabs,
  activeFile,
  dirtyFiles,
  onSelectTab,
  onCloseTab,
  onReorderTabs,
}) {
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  if (openTabs.length === 0) return null;

  const handleDragStart = (index) => (e) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (index) => (e) => {
    e.preventDefault();
    if (index !== overIndex) setOverIndex(index);
  };

  const handleDrop = (index) => (e) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== index) {
      onReorderTabs(dragIndex, index);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div className={styles.tabBar}>
      {openTabs.map((path, index) => {
        const Icon = getFileType(path).icon;
        const isActive = path === activeFile;
        const isDirty = dirtyFiles?.has(path);
        return (
          <div
            key={path}
            className={`${styles.tab} ${isActive ? styles.tabActive : ""} ${
              overIndex === index && dragIndex !== index ? styles.tabDragOver : ""
            }`}
            draggable
            onDragStart={handleDragStart(index)}
            onDragOver={handleDragOver(index)}
            onDrop={handleDrop(index)}
            onDragEnd={handleDragEnd}
            onClick={() => onSelectTab(path)}
            title={path}
          >
            <span className={styles.tabIcon}>
              <Icon />
            </span>
            <span className={styles.tabLabel}>{getBaseName(path)}</span>
            {isDirty ? (
              <span
                className={styles.dirtyDot}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(path);
                }}
                title="Unsaved changes — click to close"
              />
            ) : (
              <button
                className={styles.closeBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(path);
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
