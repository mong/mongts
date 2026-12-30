import type { Knex } from "knex";
import type { DataPoint, IndicatorData, Registry } from "types";
import db from "../../db";
import type { Filter } from ".";

const DEFAULT_LANGUAGE = "no";

export const aggData = (filter?: Filter): Promise<DataPoint[]> =>
  db
    .select(
      "id",
      "ind_id as indicatorID",
      "unit_name as unitName",
      "unit_level",
      "year",
      "var",
      "denominator",
      "dg",
      "context",
      "delivery_time as deliveryTime",
      "delivery_latest_affirm as affirmTime",
    )
    .from("agg_data")
    .modify(withDataFilter, filter);

export const indTable = (filter?: Filter): Promise<IndicatorData[]> =>
  db
    .select(
      "id as indicatorID",
      db.raw("COALESCE(ind_description.title, ind.title) as indicatorTitle"),
      "level_green as levelGreen",
      "level_yellow as levelYellow",
      "level_direction as levelDirection",
      "min_denominator as minDenominator",
      "min_value as minValue",
      "max_value as maxValue",
      "ind.short_description as shortDescription",
      db.raw(
        "COALESCE(ind_description.description, ind.long_description) as longDescription",
      ),
      "type as indType",
      "name as sortingName",
      "sformat as format",
      "registry_id as registerID",
      "dg_id as dataQualityIndicatorID",
    )
    .from("ind")
    .leftJoin("ind_description", function () {
      this.on("ind.id", "=", "ind_description.ind_id").andOnVal(
        "ind_description.language",
        filter?.language ?? DEFAULT_LANGUAGE,
      );
    })
    .where("include", 1)
    .whereNot("type", "dg_beregnet_andel")
    .modify(withIndFilter, filter);

export const regTable = (filter?: Filter): Promise<Registry[]> =>
  db
    .select(
      db.raw(
        "COALESCE(registry_description.full_name, registry.full_name) as registerFullName",
      ),
      "registry.name as registerName",
      db.raw(
        "COALESCE(registry_description.short_name, registry.short_name) as registerShortName",
      ),
      "registry.id as registerID",
      "registry.nordic as nordic",
    )
    .from("registry")
    .leftJoin("registry_description", function () {
      this.on("registry.id", "=", "registry_description.registry_id").andOnVal(
        "registry_description.language",
        filter?.language ?? DEFAULT_LANGUAGE,
      );
    })
    .modify(withRegFilter, filter);

function withRegFilter(builder: Knex.QueryBuilder, filter?: Filter) {
  if (filter?.register) {
    builder.where("name", filter.register);
  }
  if (filter?.nordic !== undefined) {
    builder.where("nordic", filter.nordic ? 1 : 0);
  }
}

function withIndFilter(builder: Knex.QueryBuilder, filter?: Filter) {
  if (filter?.type) {
    if (filter.type === "dg") {
      builder.whereIn("type", ["dg", "dg_andel"]);
    }
    if (filter.type === "ind") {
      builder.whereNotIn("type", ["dg", "dg_andel"]);
    }
  }
  if (filter?.ind_id) {
    builder.where("id", filter.ind_id);
  }
  if (filter?.register) {
    builder.whereIn("registry_id", function (this: Knex.QueryBuilder) {
      this.select("registry.id")
        .from("registry")
        .modify(registerFilter, filter.register ?? "");
    });
  }
}

function withDataFilter(builder: Knex.QueryBuilder, filter?: Filter) {
  if (filter?.id) {
    builder.where("id", filter.id);
  }
  if (filter?.year && typeof filter?.year === "number") {
    builder.where("year", filter.year);
  }
  if (filter?.unit_name) {
    builder.whereIn("unit_name", filter.unit_name);
  }
  if (filter?.unit_level) {
    builder.andWhere("unit_level", filter.unit_level);
  }
  if (filter?.context) {
    builder.where("context", filter.context);
  }
  if (filter?.register) {
    builder.whereIn("ind_id", function (this: Knex.QueryBuilder) {
      this.select("ind.id")
        .from("ind")
        .modify(registerFilter, filter.register ?? "");
    });
  }
}

function registerFilter(builder: Knex.QueryBuilder, registerName: string) {
  builder.where("registry_id", function (this: Knex.QueryBuilder) {
    this.select("id").from("registry").where("name", registerName);
  });
}

export const medfieldTable = () => {
  const medfields = db
    .select("medfield_id", "registry_id")
    .from("registry_medfield");
  return medfields;
};
