import React, { useState } from "react";
import {
  Button,
  Menu,
  MenuItem,
  Box,
  Divider,
} from "@mui/material";

// Component Imports
import CaseHistoryAdult from "./CaseHistoryAdult";
import CaseHistoryChild from "./CaseHistoryChild";
import HearingWellness from "./HearingWelness";
import HearingEvaluationAdult from "./HearingEvaluationAdult";
import HearingEvaluationChild from "./HearingEvaluationChild";
import HearingAidTraining from "./HearingAidTraining";
import ProcuringHearingAid from "./ProcuringHearingAid";
import HearingFollow from "./HearingFollow";
import ListeningTrainingUnit from "./ListeningTrainingUnit";
import OutReach from "./OutReach";
import SchoolScreeningForm from "./SchoolScreeningForm";
import Hypercusis from "./Hypercusis";
import Tinnitus from "./Tinnitus";
import VestibularForm from "./VestibularForm";
import Cochlear from "./Cochlear";
import Demographic from "./Demographic";
import IntraOp from "./IntraOp";
import SwitchOn from "./SwitchOn";
import Mapping from "./Mapping";
import OutCome from "./OutCome";
import Prenatal from "./Prenatal";
import PrenatalHistory from "./PrenatalHistory";
import PrenatalTest from "./PrenatalTest";

// Dropdown Modules
const dropdownModules = [
  {
    label: "Case History",
    options: [
      { label: "Adult", component: <CaseHistoryAdult /> },
      { label: "Child", component: <CaseHistoryChild /> },
    ],
  },
  {
    label: "Hearing Evaluation",
    options: [
      { label: "Adult", component: <HearingEvaluationAdult /> },
      { label: "Child", component: <HearingEvaluationChild /> },
    ],
  },
  {
    label: "Hearing Aid",
    options: [
      { label: "Hearing Aid Trial", component: <HearingAidTraining /> },
      { label: "Hearing Aid Programming", component: <ProcuringHearingAid /> },
     { label: "Hearing Aid Followup", component: <HearingFollow /> },
    ],
  },
  {
    label: "Cochlear Implant",
    options: [
      { label: "Demographic", component: <Demographic /> },
      { label: "Intra Op", component: <IntraOp /> },
     { label: "Switch on", component: <SwitchOn /> },
        { label: "Mapping", component: <Mapping /> },
          { label: "Outcome", component: <OutCome /> }
    ],
  },
   {
    label: "Prenatal",
    options: [
      { label: "Prenatal history", component:<PrenatalHistory /> },
      { label: "Prenatal tests", component: <PrenatalTest /> },

    ],
  },
];

// Flat Modules
const flatModules = [
  { label: "Tinnitus", component: <Tinnitus/> },
  { label: "Hearing", component: <HearingWellness /> },
  { label: "Cochlear", component: <Cochlear /> },
  { label: "NBHS", component: <div>NBHS Content</div> },
  { label: "GEWC", component: <div>GEWC Content</div> },
  { label: "LTU", component: <ListeningTrainingUnit /> },
  { label: "School Screening", component: <SchoolScreeningForm/> },
  { label: "Vestibular Assessment", component: <VestibularForm/>},
  { label: "Hypercusis", component: <Hypercusis /> },
  { label: "OutReach", component: <OutReach/> },
  { label: "Prenatal", component: <Prenatal/> }
]; 

// Combine All
const allModules = [
  ...dropdownModules.map((mod) => ({ ...mod, isDropdown: true })),
  ...flatModules.map((mod) => ({ ...mod, isDropdown: false })),
];

// Main Component
const HeaderButtons = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [selectedContent, setSelectedContent] = useState(null);
  const [selectedLabel, setSelectedLabel] = useState("");
  const [isScrolling] = useState(true);

  // Dropdown handler
  const handleDropdownClick = (event, mod) => {
    setAnchorEl(event.currentTarget);
    setDropdownOptions(mod.options);
    setSelectedLabel(mod.label);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setDropdownOptions([]);
  };

  // Flat button click
  const handleFlatButtonClick = (mod) => {
    setSelectedContent(mod.component);
    setSelectedLabel(mod.label);
  };

  return (
    <Box sx={{ my: 4 }}>
      <Divider sx={{ mb: 2 }} />

      {/* Scrolling Ribbon */}
      <Box
        sx={{
          overflow: "hidden",
          width: "100%",
          backgroundColor: "#f0f0f0",
          borderRadius: "8px",
          position: "relative",
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            gap: 1,
            px: 1,
            animation: isScrolling ? "scrollLeft 20s linear infinite" : "none",
            "@keyframes scrollLeft": {
              "0%": { transform: "translateX(0)" },
              "100%": { transform: "translateX(-50%)" },
            },
          }}
        >
          {[...allModules, ...allModules].map((mod, index) => {
            const isSelected = selectedLabel === mod.label;

            return (
              <Button
                key={index}
                onClick={(e) =>
                  mod.isDropdown
                    ? handleDropdownClick(e, mod)
                    : handleFlatButtonClick(mod)
                }
                sx={{
                  textTransform: "capitalize",
                  fontWeight: 600,
                  fontSize: "15px",
                  fontFamily: "'Poppins', sans-serif",
                  whiteSpace: "nowrap",
                  px: 3,
                  py: 1.2,
                  borderRadius: "30px",
                  flexShrink: 0,
                  backgroundColor: isSelected ? "#0d1b2a" : "#e8ecf1", // dark navy for selected, light gray for default
                  color: isSelected ? "#ffffff" : "#0d1b2a", // white on selected, navy text on default
                  border: isSelected ? "2px solid #1b263b" : "1px solidrgb(17, 159, 221)",
                  boxShadow: isSelected ? "0 4px 12px rgba(227, 236, 245, 0.4)" : "none",
                  transition: "all 0.3s ease-in-out",
                  "&:hover": {
                    backgroundColor: isSelected ? "#16293f" : "#dce6f1", // darker navy or hover blue
                    color: "#ffffff",
                    transform: "scale(1.03)",
                    boxShadow: "0 6px 14px rgba(13, 27, 42, 0.4)",
                  },
                }}
              >
                {mod.label}
              </Button>

            );
          })}
        </Box>
      </Box>

      {/* Dropdown Options */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        {dropdownOptions.map((option) => (
          <MenuItem
            key={option.label}
            onClick={() => {
              setSelectedContent(option.component);
              setSelectedLabel(option.label);
              handleMenuClose();
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>

      {/* Render Selected Content */}
      <Box sx={{ mt: 3 }}>{selectedContent}</Box>
    </Box>
  );
};

export default HeaderButtons;
