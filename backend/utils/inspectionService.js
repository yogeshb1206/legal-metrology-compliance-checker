const supabaseAdmin = require("./supabaseAdmin");

async function createInspection(data) {
    const { data: inspection, error } = await supabaseAdmin
        .from("inspections")
        .insert([data])
        .select()
        .single();

    if (error) {
        throw error;
    }

    return inspection;
}

async function updateInspection(id, data) {
    const { data: inspection, error } = await supabaseAdmin
        .from("inspections")
        .update(data)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return inspection;
}

module.exports = {
    createInspection,
    updateInspection
};
