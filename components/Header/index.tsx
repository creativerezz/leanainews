'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './index.module.css';

export default function Header() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check if user has a saved preference
    const savedMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedMode);
    if (savedMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', String(newMode));

    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink}>
        <h1 className={styles.logo}>LEANAI NEWS</h1>
      </Link>
      <button
        onClick={toggleDarkMode}
        className={styles.darkModeToggle}
        aria-label="Toggle dark mode"
      >
        {darkMode ? '☀️' : '🌙'}
      </button>
    </header>
  );
}
