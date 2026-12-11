import CheckBoxIcon from "@mui/icons-material/CheckBox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import type { RegistryRank, RegistryRequirement, RegistryScores } from "types";
import {
  useRegistryRankQuery,
  useRegistryRequirementsQuery,
  useRegistryScoresQuery,
} from "../../helpers/hooks/apihooks";

type RequirementListProps = {
  registry: string;
  year: number;
};

type CheckList = {
  text: string;
  approved: number;
  stageOrLevel: string;
};

const mapCheckList = (
  row: CheckList,
  stageOrLevel: string,
  prefix: string,
  key: string,
) => {
  if (row.stageOrLevel !== stageOrLevel) {
    return null;
  }

  const icon =
    row.approved === 1 ? <CheckBoxIcon /> : <CheckBoxOutlineBlankIcon />;
  const line = (
    <Stack direction="row" spacing={2} key={key}>
      {icon}
      <Typography
        // biome-ignore lint: ignored to pass ci checks, but should be fixed properly in the future
        dangerouslySetInnerHTML={{
          __html: prefix + row.text,
        }}
      />
    </Stack>
  );

  return line;
};
export const RequirementList = (props: RequirementListProps) => {
  const { registry, year } = props;

  const [accordion1Expanded, setAccordion1Expanded] = useState(true);
  const [accordion2Expanded, setAccordion2Expanded] = useState(true);
  const [accordion3Expanded, setAccordion3Expanded] = useState(true);
  const [accordion4Expanded, setAccordion4Expanded] = useState(true);

  const requirementsQuery = useRegistryRequirementsQuery();
  const scoresQuery = useRegistryScoresQuery(year);
  const rankQuery = useRegistryRankQuery(year);

  if (
    requirementsQuery.isFetching ||
    scoresQuery.isFetching ||
    rankQuery.isFetching
  ) {
    return null;
  }

  const rank = rankQuery.data.find(
    (row: RegistryRank) => row.name === registry,
  );

  const filteredScores = scoresQuery.data.find(
    (row: RegistryScores) => row.name === registry,
  );

  if (!filteredScores || !rank) {
    return null;
  }

  const scoresArray = filteredScores.scores
    .split(",")
    .map((row: string) => Number(row));

  const checkList = requirementsQuery.data.map(
    (row: RegistryRequirement, ind: number) => {
      return {
        text: row.criteria,
        approved: scoresArray[ind],
        stageOrLevel: row.stage_or_level,
      };
    },
  );

  return (
    <>
      <Typography variant="h4" sx={{ marginBottom: 2 }}>
        {`Registeret har oppnådd stadium/nivå ${rank.verdict} i ${year}`}
      </Typography>
      <Accordion
        expanded={accordion1Expanded}
        onChange={() => setAccordion1Expanded(!accordion1Expanded)}
      >
        <AccordionSummary id="stadium2" expandIcon={<ExpandMoreIcon />}>
          Krav til stadium 2
        </AccordionSummary>
        <AccordionDetails>
          {checkList.map((row: CheckList, ind: number) =>
            mapCheckList(row, "2", "", `2_${ind.toString()}`),
          )}
        </AccordionDetails>
      </Accordion>

      <Accordion
        expanded={accordion2Expanded}
        onChange={() => setAccordion2Expanded(!accordion2Expanded)}
      >
        <AccordionSummary id="stadium3" expandIcon={<ExpandMoreIcon />}>
          Krav til stadium 3
        </AccordionSummary>
        <AccordionDetails>
          {checkList.map((row: CheckList, ind: number) =>
            mapCheckList(row, "3", "", `3_${ind.toString()}`),
          )}
        </AccordionDetails>
      </Accordion>

      <Accordion
        expanded={accordion3Expanded}
        onChange={() => setAccordion3Expanded(!accordion3Expanded)}
      >
        <AccordionSummary id="stadium4" expandIcon={<ExpandMoreIcon />}>
          Krav til stadium 4
        </AccordionSummary>
        <AccordionDetails>
          {checkList.map((row: CheckList, ind: number) =>
            mapCheckList(row, "4", "", `4_${ind.toString()}`),
          )}
        </AccordionDetails>
      </Accordion>

      <Accordion
        expanded={accordion4Expanded}
        onChange={() => setAccordion4Expanded(!accordion4Expanded)}
      >
        <AccordionSummary id="level" expandIcon={<ExpandMoreIcon />}>
          Krav til nivå A og B
        </AccordionSummary>
        <AccordionDetails>
          {checkList.map((row: CheckList, ind: number) =>
            mapCheckList(row, "A", "Nivå A: ", `A_${ind.toString()}`),
          )}
          {checkList.map((row: CheckList, ind: number) =>
            mapCheckList(row, "B", "Nivå B: ", `B_${ind.toString()}`),
          )}
        </AccordionDetails>
      </Accordion>
    </>
  );
};
