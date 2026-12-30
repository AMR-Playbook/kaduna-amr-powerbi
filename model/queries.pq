// Power Query for Kaduna AMR Watch. SYNTHETIC PRACTICE DATA.
// Make one blank query for each block below, give it the name in the heading,
// open Advanced Editor and paste. Not yet run in Power BI Desktop.

// ===== Source_Workbook (turn off Enable load) =====
// Change the path to your own copy of the seed workbook.
let
    Source = Excel.Workbook ( File.Contents ( "C:\kaduna\Kaduna_AMR_Clean_Handoff_v2.xlsx" ), null, true )
in
    Source

// ===== ast_results =====
let
    Sheet = Source_Workbook { [ Item = "5_AST_RESULTS", Kind = "Sheet" ] } [Data],
    Headers = Table.PromoteHeaders ( Sheet, [ PromoteAllScalars = true ] ),
    Typed = Table.TransformColumnTypes ( Headers, {
        { "isolate_id", type text }, { "collection_date", type date }, { "year", Int64.Type },
        { "hospital_code", type text }, { "ward", type text }, { "specimen", type text },
        { "organism_clean", type text }, { "organism_group", type text }, { "antibiotic", type text },
        { "antibiotic_class", type text }, { "aware_category", type text }, { "method", type text },
        { "guideline", type text }, { "result", type text }, { "is_synthetic", type logical } } )
in
    Typed

// ===== isolates =====
let
    Sheet = Source_Workbook { [ Item = "4_ISOLATES", Kind = "Sheet" ] } [Data],
    Headers = Table.PromoteHeaders ( Sheet, [ PromoteAllScalars = true ] ),
    Typed = Table.TransformColumnTypes ( Headers, {
        { "isolate_id", type text }, { "patient_id", type text }, { "hospital_code", type text },
        { "hospital_label", type text }, { "hospital_type", type text }, { "collection_date", type date },
        { "report_date", type date }, { "turnaround_days", Int64.Type }, { "year", Int64.Type }, { "month", Int64.Type },
        { "quarter", type text }, { "lga_residence", type text }, { "setting", type text }, { "ward", type text },
        { "age_years", Int64.Type }, { "age_days", Int64.Type }, { "age_missing", type text }, { "sex", type text },
        { "specimen", type text }, { "organism_as_recorded", type text }, { "organism_clean", type text },
        { "organism_group", type text }, { "first_isolate_flag", type text }, { "prior_antibiotic_use", type text },
        { "empiric_antibiotic", type text }, { "empiric_active", type text }, { "esbl_screen", type text },
        { "carbapenemase_screen", type text }, { "n_drugs_tested", Int64.Type },
        { "n_classes_nonsusceptible", Int64.Type }, { "mdr_flag", type text }, { "outcome", type text },
        { "length_of_stay_days", Int64.Type }, { "is_synthetic", type logical } } )
in
    Typed

// ===== To switch to the database later =====
// Replace the first two steps of ast_results and isolates with this, signing in
// as amr_analyst. The views have the same columns, plus is_first_isolate.
//     Source = PostgreSQL.Database ( "localhost", "kaduna_amr" ),
//     Headers = Source { [ Schema = "public", Item = "v_ast_results" ] } [Data],
// For real data, also keep only the rows where is_first_isolate is true in
// ast_results. In the practice data every isolate is a first isolate.

// ===== dim_antibiotic =====
let
    Kept = Table.SelectColumns ( ast_results, { "antibiotic", "antibiotic_class", "aware_category" } ),
    Unique = Table.Distinct ( Kept, { "antibiotic" } )
in
    Unique

// ===== dim_organism =====
let
    Kept = Table.SelectColumns ( isolates, { "organism_clean", "organism_group" } ),
    Unique = Table.Distinct ( Kept, { "organism_clean" } )
in
    Unique

// ===== dim_hospital =====
let
    Kept = Table.SelectColumns ( isolates, { "hospital_code", "hospital_label", "hospital_type" } ),
    Unique = Table.Distinct ( Kept, { "hospital_code" } )
in
    Unique

// ===== dim_ward =====
let
    Unique = Table.Distinct ( Table.SelectColumns ( isolates, { "ward" } ) )
in
    Unique

// ===== dim_specimen =====
let
    Unique = Table.Distinct ( Table.SelectColumns ( isolates, { "specimen" } ) )
in
    Unique

// ===== evidence (REAL figures, no relationships) =====
let
    Source = #table (
        type table [ Order = Int64.Type, Figure = text, Meaning = text, Source = text, Link = text ],
        {
            { 1, "34 of 42", "Kaduna facility-years with no public resistance data found, six hospitals, 2020 to 2026",
              "Project evidence register, sheet Coverage_Gaps. Web searches, not a full review.", "" },
            { 2, "64,500", "Deaths in Nigeria in 2019 caused directly by resistant bacteria (model estimate)",
              "GRAM estimate quoted in BMC Medical Genomics, 2025", "https://link.springer.com/article/10.1186/s12920-025-02163-y" },
            { 3, "263,400", "Deaths in Nigeria in 2019 where resistant bacteria were involved. Includes the 64,500.",
              "GRAM estimate quoted in BMC Medical Genomics, 2025", "https://link.springer.com/article/10.1186/s12920-025-02163-y" },
            { 4, "March 2026", "End of the last phase of the UK Fleming Fund",
              "The Lancet Microbe, 2025", "https://www.thelancet.com/journals/lanmic/article/PIIS2666-5247(25)00167-3/fulltext" }
        } )
in
    Source
