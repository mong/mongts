"use client";

import {
  Accordion,
  AccordionItem,
  Button,
  Dropdown,
  HeroBanner,
  Icon,
  PageContent,
} from "@mong/material-ui";
import {
  Paper,
  type SelectChangeEvent,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import { useChartProApiRef } from "@mui/x-charts-pro";
import { useQueryState } from "nuqs";
import { useState } from "react";
import type { IndicatorData, RegisterData, RegisterName } from "types";
import { mainQueryStateConfig } from "@/app_config";
import { MedicalFieldPopup } from "@/components/DialogBox/MedicalFieldPopup";
import { Markdown } from "@/components/Markdown";
import { getLastCompleteYear } from "@/helpers/functions";
import { formatMuiChartDataV2 } from "@/helpers/functions/formatMuiChartData";
import {
  useIndicatorQuery,
  useRegisterNamesQuery,
} from "@/helpers/hooks/apihooks";
import { MuiLineChart } from "../../Charts/MuiLineChart";

export default function NordiskeSammenlingninger() {
  const [selectedMedicalFields, setSelectedMedicalFields] = useQueryState(
    "registries",
    mainQueryStateConfig.registries,
  );

  const [selectedLanguage, setSelectedLanguage] = useState("no");
  const handleLanguageChange = (
    event: SelectChangeEvent<string | string[]>,
  ) => {
    const nextValue = event.target.value;
    setSelectedLanguage(
      Array.isArray(nextValue) ? (nextValue[0] ?? "no") : nextValue,
    );
  };

  const indicatorQuery = useIndicatorQuery({
    nested: true,
    type: "ind",
  });

  const registerNamesQuery = useRegisterNamesQuery();

  const nordicRegistries = new Set(
    ((registerNamesQuery.data as RegisterName[] | undefined) ?? [])
      .filter((registry) => registry.nordic === 1)
      .map((registry) => registry.rname),
  );

  const registers = Array.isArray(indicatorQuery.data)
    ? (indicatorQuery.data as RegisterData[])
    : [];

  const selectedRegistriesSet = new Set(selectedMedicalFields);
  const selectedRegisters = registers
    .filter(
      (register) =>
        selectedRegistriesSet.has(register.registerName) &&
        nordicRegistries.has(register.registerName),
    )
    .map((register) => ({
      ...register,
      indicatorData: filterCountries(register.indicatorData),
    }))
    .filter((register) => register.indicatorData.length > 0);

  const languageDropdownItems = {
    groups: [
      {
        items: [
          { value: "no", label: "Norsk" },
          { value: "se", label: "Svenska" },
          { value: "dk", label: "Dansk" },
          { value: "fi", label: "Suomi" },
          { value: "is", label: "Íslenska" },
          { value: "en", label: "English" },
        ],
      },
    ],
  };

  const [medicalFieldPopupOpen, setMedicalFieldPopupOpen] = useState(false);

  const handleMedicalFieldButtonClick = () => {
    setMedicalFieldPopupOpen(true);
  };

  const [urlCopied, setUrlCopied] = useState<boolean>(false);
  const urlCopiedTimeout = 3000;

  return (
    <Box>
      <HeroBanner
        description="Her kan du se resultater fra nasjonale medisinske kvalitetsregistre, og sammenligne indikatorer mellom nordiske land"
        title="Nordiske sammenligninger"
        image="/hero-bg-6.jpg"
      />
      <div className="flex bg-neutral-0 w-full align-middle justify-center px-6 md:px-12 sticky top-0 z-60 shadow-xs">
        <div className="flex flex-col w-full h-full max-w-360">
          <Toolbar disableGutters={true}>
            <div className="flex flex-row max-w-360 w-full justify-between items-center pb-2 md:pb-4">
              <div className="flex flex-row md:flex-row gap-6 md:gap-4 w-full">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex flex-col text-small font-semibold text-brand-primary-900">
                    Fagområde
                    <Button
                      onClick={handleMedicalFieldButtonClick}
                      data-testid="MedicalFieldPopUpButton"
                    >
                      Velg fagområde
                    </Button>
                  </div>
                  <MedicalFieldPopup
                    open={medicalFieldPopupOpen}
                    updateRegistries={setSelectedMedicalFields}
                    setOpen={setMedicalFieldPopupOpen}
                    onSubmit={setSelectedMedicalFields}
                    nordicOnly
                  />
                  <div className="flex flex-col text-small font-semibold text-brand-primary-900">
                    Språk
                    <Dropdown
                      value={selectedLanguage.toString()}
                      onChange={handleLanguageChange}
                      items={languageDropdownItems}
                    />
                  </div>
                </div>
              </div>
              <div
                className="pb-4 pl-6 hidden md:block"
                data-testid="copy-url-button"
              >
                <Button
                  startIcon={<Icon size="small" symbol="content_copy" />}
                  variant="secondary"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    setUrlCopied(true);
                    setTimeout(() => {
                      setUrlCopied(false);
                    }, urlCopiedTimeout);
                  }}
                >
                  {urlCopied ? "Link kopiert" : "Kopier denne visningen"}
                </Button>
              </div>
            </div>
          </Toolbar>
        </div>
      </div>
      <PageContent>
        {indicatorQuery.isLoading ? (
          <Stack
            spacing={2}
            sx={{
              minHeight: "320px",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Typography variant="h5">Laster nordiske data...</Typography>
          </Stack>
        ) : indicatorQuery.isError ? (
          <Stack
            spacing={2}
            sx={{
              minHeight: "320px",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Typography variant="h5">Kunne ikke hente nordiske data</Typography>
          </Stack>
        ) : selectedRegisters.length > 0 ? (
          <div className="flex w-full items-center justify-center px-6 py-12 sm:px-12">
            <Stack spacing={5} className="h-full w-full max-w-360">
              {selectedRegisters.map((register) => (
                <Stack key={register.registerName} spacing={3}>
                  <Paper
                    elevation={0}
                    sx={{
                      alignItems: "center",
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E5E7EB",
                      borderRadius: "16px",
                      display: "flex",
                      justifyContent: "space-between",
                      px: 4,
                      py: 2.5,
                    }}
                  >
                    <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                      <Typography
                        variant="h4"
                        sx={{
                          color: "#1E4EA1",
                          fontSize: { xs: "1.6rem", md: "2rem" },
                          fontWeight: 700,
                          lineHeight: 1.2,
                        }}
                      >
                        {register.registerShortName}
                      </Typography>
                    </Stack>
                    <Button
                      disabled={false}
                      fullWidth={false}
                      loading={false}
                      onClick={() => {}}
                      startIcon={<Icon size="small" symbol="more_vert" />}
                      variant="secondary"
                    >
                      Last ned
                    </Button>
                  </Paper>

                  <div
                    // Container for chart, if only 1 chart it will span the full width, otherwise it will be a responsive grid
                    className={`grid h-full w-full gap-12 ${
                      register.indicatorData.length === 1
                        ? "grid-cols-1"
                        : "md:grid-cols-1 lg:grid-cols-2"
                    }`}
                  >
                    {register.indicatorData.map((indicator) => (
                      <ChartCard
                        key={`${register.registerName}-${indicator.indicatorID}`}
                        data={indicator}
                        registryName={register.registerFullName}
                        language={selectedLanguage}
                      />
                    ))}
                  </div>
                </Stack>
              ))}
            </Stack>
          </div>
        ) : (
          <Stack
            spacing={6}
            sx={{
              height: "484px",
              justifyContent: "center",
              alignItems: "center",
              background: "#FFFFFF",
              border: "1px solid #2354AE",
              borderRadius: "16px",
            }}
          >
            <h3>
              {selectedMedicalFields.length > 0
                ? "Ingen nordiske data for valgt fagområde"
                : "Velg et fagområde for å se resultater"}
            </h3>
            {selectedMedicalFields.length === 0 && (
              <Button onClick={handleMedicalFieldButtonClick}>
                Velg fagområde
              </Button>
            )}
          </Stack>
        )}
      </PageContent>
    </Box>
  );
}

type ChartCardProps = {
  data: IndicatorData;
  registryName: string;
  language: string;
};

/* Written to match ChartRowV2 in TreatmentQuality */
function ChartCard({ data, registryName, language }: ChartCardProps) {
  const [zoom, setZoom] = useState<boolean>(false);
  const apiRef = useChartProApiRef<"line">();

  if (data.data === undefined) {
    return <div>No data</div>;
  }

  const dataFormat = data.format ? data.format : ",.0%";
  const percentage = dataFormat.includes("%");

  /* Holds country names and strips duplicates */
  const unitNames = Array.from(new Set(data.data.map((row) => row.unitName)));

  /* Creates graph lines from input data */
  const { lineData, uniqueYears } = formatMuiChartDataV2(
    data,
    unitNames,
    "caregiver",
    dataFormat,
  );

  const translatedLineData = lineData.map((line, index) => ({
    ...line,
    label: formatUnitName(unitNames[index], language),
  }));

  /* The delivery_latest_affirm date can be different depending on the year.
   * Find the latest year and use that. */
  const affirmYears = data.data.map((row) => {
    return getLastCompleteYear(row.affirmTime, 0, true);
  }) as number[];

  const lastAffirmYear = Math.max(...affirmYears);

  const valueAxisFormatter = (value: number) => {
    return percentage ? `${Math.round(value * 100)} %` : `${value}`;
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4 p-5">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold text-neutral-800">
              {data.indicatorTitle ?? "Uten tittel"}
            </h3>
            <p className="text-sm text-neutral-500">{registryName}</p>
          </div>
          <Button
            onClick={() => {
              setZoom(!zoom);
            }}
            startIcon={<Icon symbol="search" size="medium" />}
            variant="filled"
          >
            Zoom
          </Button>
        </div>
      </div>

      <MuiLineChart
        data={data}
        lineData={translatedLineData}
        uniqueYears={uniqueYears}
        percentage={percentage}
        valueAxisFormatter={valueAxisFormatter}
        lastAffirmYear={lastAffirmYear}
        zoom={zoom}
        figureHeight={500}
        apiRef={apiRef}
        tickFontSize={12}
        yAxisWidth={45}
        xAxisHeight={30}
        showLogo={false}
      />
      <div className="px-5 pb-5">
        <Accordion keyId="accordion-item-story" variant="text">
          <AccordionItem
            defaultOpen={false}
            showIcon
            title="Data og datakvalitet"
            variant="text"
          >
            <Markdown>{data.longDescription ?? ""}</Markdown>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}

/* nestedData has no unit_level, so countries are matched by name */
const countryNames = new Set(["nasjonalt", "danmark", "island", "norge"]);

/* Keeps only country rows, and drops indicators left without any */
function filterCountries(indicators: IndicatorData[]) {
  return indicators
    .map((indicator) => ({
      ...indicator,
      data: indicator.data?.filter((row) =>
        countryNames.has(row.unitName.toLowerCase()),
      ),
    }))
    .filter((indicator) => indicator.data?.length);
}

// Format unit names based on the selected language
function formatUnitName(unitName: string, language: string) {
  const translations: Record<string, Record<string, string>> = {
    no: {
      Nasjonalt: "Norge",
      Sverige: "Sverige",
      Danmark: "Danmark",
      Finland: "Finland",
      Island: "Island",
    },
    se: {
      Nasjonalt: "Norge",
      Sverige: "Sverige",
      Danmark: "Danmark",
      Finland: "Finland",
      Island: "Island",
    },
    dk: {
      Nasjonalt: "Norge",
      Sverige: "Sverige",
      Danmark: "Danmark",
      Finland: "Finland",
      Island: "Island",
    },
    fi: {
      Nasjonalt: "Norja",
      Sverige: "Ruotsi",
      Danmark: "Tanska",
      Finland: "Suomi",
      Island: "Islanti",
    },
    is: {
      Nasjonalt: "Noregur",
      Sverige: "Svíþjóð",
      Danmark: "Danmörk",
      Finland: "Finnland",
      Island: "Ísland",
    },
    en: {
      Nasjonalt: "Norway",
      Sverige: "Sweden",
      Danmark: "Denmark",
      Finland: "Finland",
      Island: "Iceland",
    },
  };

  const translatedUnitName = translations[language]?.[unitName];
  if (translatedUnitName) return translatedUnitName;

  // If no translation is found, return the original unit name with the first letter capitalized
  return unitName.charAt(0).toUpperCase() + unitName.slice(1);
}
