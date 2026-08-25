import React, { createContext, useContext, useState } from 'react';

interface FilterContextType {
  academicYear: string;
  setAcademicYear: (year: string) => void;
  semester: string;
  setSemester: (sem: string) => void;
  availableYears: string[];
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [academicYear, setAcademicYear] = useState<string>('2025-26');
  const [semester, setSemester] = useState<string>('ALL');

  const availableYears = ['2025-26', '2024-25', '2023-24', '2022-23'];

  return (
    <FilterContext.Provider
      value={{
        academicYear,
        setAcademicYear,
        semester,
        setSemester,
        availableYears,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilter = () => {
  const context = useContext(FilterContext);
  if (!context) throw new Error('useFilter must be used within FilterProvider');
  return context;
};
