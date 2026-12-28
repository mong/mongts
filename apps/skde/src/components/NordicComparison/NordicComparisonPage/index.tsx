"use client";

import {
  Accordion,
  AccordionItem,
  Box,
  Button,
  Dropdown,
  HeroBanner,
  IconButtonGroup,
  LoadingLogo,
  PageContent,
  RotateDevice,
} from "@mong/material-ui";
import { type SelectChangeEvent, Toolbar, Typography } from "@mui/material";
import { useChartProApiRef } from "@mui/x-charts-pro";
import type { UseQueryResult } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { useState } from "react";
import type {
  IndicatorData,
  Medfield,
  RegisterData,
  RegisterName,
} from "types";
import { mainQueryStateConfig } from "@/app_config";
import {
  PopupSelect,
  type PopupSelectData,
} from "@/components/DialogBox/PopupSelect";
import { Markdown } from "@/components/Markdown";
import { getLastCompleteYear } from "@/helpers/functions";
import {
  formatMuiChartDataV2,
  makeOnBeforeExport,
} from "@/helpers/functions/formatMuiChartData";
import {
  useIndicatorQuery,
  useMedicalFieldsQuery,
  useRegisterNamesQuery,
} from "@/helpers/hooks/apihooks";
import { MuiLineChart } from "../../Charts/MuiLineChart";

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

type titleNamesType = {
  field: string;
  selectField: string;
  selectFieldDesc: string;
  selectFieldCol: string;
  popupShow: string;
  popupClear: string;
  noData: string;
  errData: string;
  lang: string;
  title: string;
  subtitle: string;
  about: string;
  rotateDevice: string;
};

const titleNames: Record<string, titleNamesType> = {
  no: {
    field: "Fagområde",
    selectField: "Velg fagområde",
    selectFieldDesc: "Velg et fagområde du vil se resultater fra",
    selectFieldCol: "Velg et fagområde på venstre side",
    popupShow: "Vis resultat",
    popupClear: "Tøm filter",
    noData: "Ingen data for valgt fagområde",
    errData: "Kunne ikke hente nordiske data",
    lang: "Språk",
    title: "Nordiske sammenligninger",
    subtitle:
      "Her kan du se resultater fra nasjonale medisinske kvalitetsregistre, og sammenligne indikatorer mellom nordiske land",
    about: "Om indikatoren",
    rotateDevice:
      "Innholdet støttes kun på bredere skjermer. Prøv å snu enheten din.",
  },
  se: {
    field: "Ämnesområde",
    selectField: "Välj ämnesområde",
    selectFieldDesc: "Välj ett ämnesområde som du vill se resultat från",
    selectFieldCol: "Välj ett ämnesområde till vänster",
    popupShow: "Visa resultat",
    popupClear: "Rensa filter",
    noData: "Inga data för valt ämnesområde",
    errData: "Kunde inte hämta nordiska data",
    lang: "Språk",
    title: "Nordiska jämförelser",
    subtitle:
      "Här kan du se resultat från nationella medicinska kvalitetsregister och jämföra indikatorer mellan nordiska länder",
    about: "Om indikatorn",
    rotateDevice:
      "Innehållet stöds endast på bredare skärmar. Prova att vrida på enheten.",
  },
  dk: {
    field: "Fagområde",
    selectField: "Vælg fagområde",
    selectFieldDesc: "Vælg et fagområde, du vil se resultater fra",
    selectFieldCol: "Vælg et fagområde i venstre side",
    popupShow: "Vis resultat",
    popupClear: "Ryd filter",
    noData: "Ingen data for valgt fagområde",
    errData: "Kunne ikke hente nordiske data",
    lang: "Sprog",
    title: "Nordiske sammenligninger",
    subtitle:
      "Her kan du se resultater fra nationale medicinske kvalitetsregistre og sammenligne indikatorer mellem nordiske lande",
    about: "Om indikatoren",
    rotateDevice:
      "Indholdet understøttes kun på bredere skærme. Prøv at vende din enhed.",
  },
  fi: {
    field: "Aihealue",
    selectField: "Valitse aihealue",
    selectFieldDesc: "Valitse aihealue, jonka tuloksia haluat tarkastella",
    selectFieldCol: "Valitse aihealue vasemmalta",
    popupShow: "Näytä tulokset",
    popupClear: "Tyhjennä suodatin",
    noData: "Ei tietoja valitulle aihealueelle",
    errData: "Pohjoismaisia tietoja ei voitu hakea",
    lang: "Kieli",
    title: "Pohjoismaiset vertailut",
    subtitle:
      "Täällä voit tarkastella kansallisten lääketieteellisten laaturekisterien tuloksia ja vertailla indikaattoreita Pohjoismaiden välillä",
    about: "Tietoa indikaattorista",
    rotateDevice:
      "Sisältöä tuetaan vain leveämmillä näytöillä. Kokeile kääntää laitettasi.",
  },
  is: {
    field: "Fagsvið",
    selectField: "Veldu fagsvið",
    selectFieldDesc: "Veldu fagsvið sem þú vilt sjá niðurstöður frá",
    selectFieldCol: "Veldu fagsvið vinstra megin",
    popupShow: "Sýna niðurstöður",
    popupClear: "Hreinsa síu",
    noData: "Engin gögn fyrir valið fagsvið",
    errData: "Ekki tókst að sækja norræn gögn",
    lang: "Tungumál",
    title: "Norrænn samanburður",
    subtitle:
      "Hér getur þú skoðað niðurstöður úr landsbundnum læknisfræðilegum gæðaskrám og borið saman vísa á milli Norðurlanda",
    about: "Um vísinn",
    rotateDevice:
      "Efnið er aðeins stutt á breiðari skjám. Prófaðu að snúa tækinu.",
  },
  en: {
    field: "Subject area",
    selectField: "Select subject area",
    selectFieldDesc: "Select a subject area you want to see results from",
    selectFieldCol: "Select a subject area on the left",
    popupShow: "Show results",
    popupClear: "Clear filter",
    noData: "No data for selected subject area",
    errData: "Could not retrieve Nordic data",
    lang: "Language",
    title: "Nordic comparisons",
    subtitle:
      "Here you can view results from national medical quality registries and compare indicators between Nordic countries",
    about: "About the indicator",
    rotateDevice:
      "This content is only supported on wider screens. Try rotating your device.",
  },
};

export default function NordiskeSammenlingninger() {
  const [selectedMedicalFields, setSelectedMedicalFields] = useQueryState(
    "registries",
    mainQueryStateConfig.registries,
  );

  const [selectedLanguage, setSelectedLanguage] = useState("no");

  const handleLanguageChange = (
    event: SelectChangeEvent<string | string[]>,
  ) => {
    setSelectedLanguage(event.target.value as string);
  };

  const indicatorQuery = useIndicatorQuery({
    type: "ind",
    nested: true,
    nordic: true,
    unitLevel: "nation",
    context: "caregiver",
    language: selectedLanguage,
  });

  const registers = indicatorQuery.data?.filter((row: RegisterData) =>
    selectedMedicalFields.includes(row.registerName),
  );

  const [medicalFieldPopupOpen, setMedicalFieldPopupOpen] = useState(false);

  const handleMedicalFieldButtonClick = () => {
    setMedicalFieldPopupOpen(true);
  };

  const emptyStateClassName =
    "flex flex-col items-center justify-center  text-dark gap-10 min-h-50 md:min-h-100 my-6";

  const filterSelectableMedicalFields = (
    medicalFieldData: Medfield[],
    registryData: RegisterName[],
    nordicOnly?: boolean,
  ) => {
    const filteredRegistryData = registryData.filter((row) =>
      nordicOnly ? row.nordic === 1 : row.nordic !== 1,
    );

    const filteredMedicalFields = medicalFieldData
      .map((field) => ({
        ...field,
        registers: field.registers.filter((registry) =>
          filteredRegistryData.some((row) => row.rname === registry),
        ),
      }))
      .filter((field) => field.registers.length > 0);

    return {
      registryData: filteredRegistryData,
      medicalFields: filteredMedicalFields,
    };
  };

  const medicalFieldsQuery: UseQueryResult<Medfield[], Error> =
    useMedicalFieldsQuery(true);

  const registryQuery: UseQueryResult<RegisterName[], Error> =
    useRegisterNamesQuery();

  const { registryData, medicalFields: medicalFieldsData } =
    filterSelectableMedicalFields(
      medicalFieldsQuery.data ?? [],
      registryQuery.data ?? [],
      true,
    );

  const hasData = (registerName: string): boolean => {
    const register = indicatorQuery.data?.find(
      (row: RegisterData) => row.registerName === registerName,
    );

    if (!register) return false;

    return register.indicatorData.some((indicator: IndicatorData) =>
      indicator.data?.some((point) => point.var !== null),
    );
  };

  const fieldOptions: PopupSelectData[] = medicalFieldsData.map((field) => ({
    value: field.shortName,
    label: field.name,
    disabled: !field.registers.some(hasData),
    invalid: true,
    children: field.registers.map((registry) => {
      const match = registryData.find((row) => row.rname === registry);
      return {
        value: registry,
        label: match?.short_name ?? registry,
        disabled: !hasData(registry),
      };
    }),
  }));

  return (
    <>
      <HeroBanner
        description={titleNames[selectedLanguage]?.subtitle}
        title={titleNames[selectedLanguage]?.title}
        image="/hero-bg-6.jpg"
      />
      <div className="flex bg-neutral-0 w-full align-middle justify-center px-6 md:px-12 sticky top-0 z-60 shadow-xs">
        <div className="hidden md:flex flex-col w-full h-full max-w-360">
          <Toolbar disableGutters={true}>
            <div className="flex flex-row max-w-360 w-full justify-between items-center pb-2 md:pb-4">
              <div className="flex flex-row md:flex-row gap-6 md:gap-4 w-full">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex flex-col text-small font-semibold text-brand-primary-900">
                    {titleNames[selectedLanguage]?.field}
                    <Button
                      onClick={handleMedicalFieldButtonClick}
                      data-testid="MedicalFieldPopUpButton"
                    >
                      {titleNames[selectedLanguage]?.selectField}
                    </Button>
                  </div>
                  <PopupSelect
                    openState={[
                      medicalFieldPopupOpen,
                      setMedicalFieldPopupOpen,
                    ]}
                    queryState={[
                      selectedMedicalFields,
                      setSelectedMedicalFields,
                    ]}
                    data={fieldOptions}
                    labels={titleNames[selectedLanguage]}
                  />
                  <div className="flex flex-col text-small font-semibold text-brand-primary-900">
                    {titleNames[selectedLanguage]?.lang}
                    <Dropdown
                      value={selectedLanguage.toString()}
                      onChange={handleLanguageChange}
                      items={languageDropdownItems}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Toolbar>
        </div>
      </div>
      <div className="flex md:hidden flex-col gap-(--spacing-4) p-8 text-brand-primary-600">
        <RotateDevice message={titleNames[selectedLanguage]?.rotateDevice} />
      </div>
      <PageContent>
        {indicatorQuery.isLoading ? (
          <Box className="hidden md:flex bg-transparent">
            <LoadingLogo height={40} />
          </Box>
        ) : indicatorQuery.isError ? (
          <Box className="hidden md:flex bg-transparent">
            <Typography variant="h5">
              {titleNames[selectedLanguage]?.errData}
            </Typography>
          </Box>
        ) : registers.length > 0 ? (
          <Accordion keyId="nordic-indicators" variant="text">
            <div className="flex w-full items-center justify-center sm:px-12">
              {registers.map((register) => (
                <div
                  // Container for chart, if only 1 chart it will span the full width, otherwise it will be a responsive grid
                  key={register.registerName}
                  className={`hidden md:grid h-full w-full items-start gap-12 py-8 ${
                    register.indicatorData.length === 1
                      ? "grid-cols-1"
                      : "lg:grid-cols-1 xl:grid-cols-2"
                  }`}
                >
                  {[0, 1].map((column) => (
                    <div
                      key={column}
                      className="flex flex-col gap-12 empty:hidden"
                    >
                      {[...register.indicatorData]
                        .sort((a, b) => {
                          if (
                            a.sortingName !== null &&
                            b.sortingName !== null
                          ) {
                            return a.sortingName?.localeCompare(b.sortingName);
                          } else return 0;
                        })
                        .filter((_, index) => index % 2 === column)
                        .map((indicator) => (
                          <ChartCard
                            key={`${register.registerName}-${indicator.indicatorID}`}
                            data={indicator}
                            registryName={register.registerFullName}
                            language={selectedLanguage}
                          />
                        ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Accordion>
        ) : (
          <Box
            border
            className={`${emptyStateClassName} hidden md:flex flex-col justify-center`}
          >
            <h3
              className="text-nowrap"
              data-testid="hospital_profile_welcome_text"
            >
              {selectedMedicalFields.length > 0
                ? titleNames[selectedLanguage]?.noData
                : titleNames[selectedLanguage]?.selectFieldDesc}
            </h3>
            {selectedMedicalFields.length <= 0 && (
              <Button onClick={handleMedicalFieldButtonClick}>
                {titleNames[selectedLanguage]?.selectField}
              </Button>
            )}
          </Box>
        )}
      </PageContent>
    </>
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
    return <div>{titleNames[language]?.noData}</div>;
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
    <div className="min-w-0 overflow-hidden rounded-lg bg-white">
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4 p-5">
          <div className="flex flex-col gap-1 min-h-[4lh]">
            <h3 className="text-lg font-semibold text-neutral-800 max-w-md line-clamp-2 hover:line-clamp-none">
              {data.indicatorTitle}
            </h3>
            <p className="text-sm text-neutral-500">{registryName}</p>
          </div>
          <IconButtonGroup
            items={[
              {
                symbol: "download",
                size: "medium",
                onClick: () => {
                  apiRef.current?.exportAsImage({
                    onBeforeExport: makeOnBeforeExport(
                      data.indicatorTitle || "",
                      registryName,
                    ),
                  });
                },
              },
              {
                symbol: "search",
                size: "medium",
                onClick: () => setZoom(!zoom),
              },
            ]}
            border
            size="small"
          />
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
        <AccordionItem
          defaultOpen={false}
          showIcon
          title={titleNames[language]?.about}
          variant="text"
        >
          <Markdown>{data.longDescription ?? ""}</Markdown>
        </AccordionItem>
      </div>
    </div>
  );
}

const unitNameTranslations: Record<string, Record<string, string>> = {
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

// Format unit names based on the selected language
function formatUnitName(unitName: string, language: string) {
  const translatedUnitName = unitNameTranslations[language]?.[unitName];
  if (translatedUnitName) return translatedUnitName;

  // If no translation is found, return the original unit name with the first letter capitalized
  return unitName.charAt(0).toUpperCase() + unitName.slice(1);
}
