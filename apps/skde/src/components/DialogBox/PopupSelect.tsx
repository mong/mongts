import { Button, Icon, IconButton } from "@mong/material-ui";
import {
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import { columnColour1, columnColour2, columnColour3 } from "./styles";

/**
 * Input data for PopupSelect. For multi-column
 * selections that rely on an entry having subsequent
 * children.
 */
export type PopupSelectData = {
  /** Metadata name of selection. */
  value: string;
  /** Visible label name. */
  label: string;
  /** Does not contain any data */
  disabled?: boolean;
  /** Is not a selectable option */
  invalid?: boolean;
  /** Array of children of the same datatype. */
  children?: PopupSelectData[];
};

/**
 * Props for the PopupSelect. Includes various
 * parameters to enable flow between components.
 */
type PopupSelectProps = {
  /** useState passthrough to control if Popup is open. */
  openState: [boolean, Dispatch<SetStateAction<boolean>>];
  /**
   * useQueryState passthrough to keep track of
   * the url query string. E.g. ?registries=heart.
   */
  queryState: [string[], (value: string[]) => void];
  /** Array of data containing the objects in the menu. */
  data: PopupSelectData[];
  /** Text in the popup. */
  labels: {
    selectField: string;
    selectFieldCol: string;
    popupShow: string;
    popupClear: string;
  };
};

/**
 * Popup for selecting variables, the menu includes
 * support for nested children. Input data is
 * prepared for this function beforehand, and
 * it simply displays it.
 */
export const PopupSelect = (props: PopupSelectProps) => {
  const data = props.data;
  const labels = props.labels;

  const [open, setOpen] = props.openState;
  const [query, setQuery] = props.queryState;

  const [path, setPath] = useState<PopupSelectData[]>([]);

  useEffect(() => {
    const findPath = (
      options: PopupSelectData[],
      value: string,
    ): PopupSelectData[] => {
      for (const option of options) {
        if (option.value === value) return [option];

        const rest = findPath(option.children ?? [], value);
        if (rest.length > 0) return [option, ...rest];
      }
      return [];
    };
    setPath(findPath(data, query[0]));
  }, [data, query]);

  /* Array columns is recalculated on each render.
   * variable path works like an iterator for
   * array data. array columns is updated
   * with the depth of where the path is. */
  const columns: PopupSelectData[][] = [data];
  for (const option of path) {
    if (option.children) {
      columns.push(option.children);
    }
  }

  /* Calculates deepest point of nested data array.
   * This decides how many columns to prepare in
   * the HTML. */
  const getDepth = (options: PopupSelectData[]): number => {
    let deepest = 0;

    for (const option of options) {
      if (option.children) {
        deepest = Math.max(deepest, getDepth(option.children));
      }
    }

    return deepest + 1;
  };
  const depth = getDepth(data);

  const handleClick = (columnIndex: number, option: PopupSelectData) => {
    setPath([...path.slice(0, columnIndex), option]);
  };

  const handleClear = () => {
    setPath([]);
    setQuery([]);
  };

  const selected = path.at(-1);
  const handleSubmit = () => {
    if (!selected) {
      return;
    }

    setQuery([selected.value]);
    setOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const columnColours = [columnColour1, columnColour2, columnColour3];

  const columnScrollClass =
    "min-h-0 overflow-y-auto [scrollbar-width:none] hover:[&::-webkit-scrollbar-thumb]:bg-brand-primary-400";

  /* Mostly inspired by the other popup functions. */
  return (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      fullWidth
      scroll="paper"
      slotProps={{
        paper: {
          sx: {
            maxWidth: "100dvh",
            height: "80dvh",
            maxHeight: "80dvh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            paddingY: "var(--spacing-3)",
          },
        },
      }}
    >
      <div className="text-right pr-4 text-brand-primary-400 truncate">
        <IconButton onClick={handleClose} aria-label="Lukk popup">
          <Icon symbol="close" />
        </IconButton>
      </div>
      <div className="flex flex-1 min-h-0 w-full flex-col px-8 pt-0 pb-4">
        <div className="flex flex-row justify-between text-brand-primary-700">
          <h4>{labels.selectField}</h4>
        </div>
        <DialogContent
          className="flex flex-col flex-1 min-h-0 px-0! pt-4!"
          sx={{
            overflow: "hidden",
          }}
        >
          <div className="flex flex-1 min-h-0">
            {columns.map((column, columnIndex) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: columns are positional
                key={columnIndex}
                className={`flex flex-col py-5 ${columnIndex === 0 ? "rounded-l-md" : ""} ${columnIndex === columns.length - 1 && path.length > 0 ? "rounded-r-md" : ""}`}
                style={{
                  background: columnColours[columnIndex],
                  width: `${100 / depth}%`,
                }}
              >
                <RadioGroup value={path[columnIndex]?.value ?? ""}>
                  {column.map((option) => (
                    <FormControlLabel
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      disabled={option.disabled}
                      onClick={() => {
                        if (!option.disabled) handleClick(columnIndex, option);
                      }}
                      sx={{
                        width: "100%",
                        margin: "0px",
                        paddingLeft: "20px",
                        paddingRight: "10px",
                        background:
                          path[columnIndex]?.value === option.value
                            ? columnColours[columnIndex + 1]
                            : columnColours[columnIndex],
                        display: "flex",
                        alignItems: "center",
                        minWidth: 0,
                        "& .MuiFormControlLabel-label": {
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          flex: 1,
                          minWidth: 0,
                        },
                      }}
                      control={
                        <Radio
                          sx={{
                            color: "var(--brand-primary-400)",
                            flexShrink: 0,
                          }}
                        />
                      }
                    />
                  ))}
                </RadioGroup>
              </div>
            ))}
            {path.length === 0 && (
              <div
                className={`flex flex-col py-5 w-1/2 ${columnScrollClass} rounded-r-md`}
                style={{ background: columnColours[1] }}
              >
                <h6 className="flex pt-3.25 px-5 flex-1 grow text-center h-full flex-row font-regular">
                  {labels.selectFieldCol}
                </h6>
              </div>
            )}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClear}>{labels.popupClear}</Button>
          <Button
            onClick={handleSubmit}
            disabled={!selected || selected.invalid}
          >
            {labels.popupShow}
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  );
};
