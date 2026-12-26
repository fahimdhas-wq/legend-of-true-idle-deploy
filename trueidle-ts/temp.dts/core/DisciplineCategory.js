export var DisciplineCategory;
(function (DisciplineCategory) {
    DisciplineCategory["ARMORY"] = "ARMORY";
    DisciplineCategory["HERBLORE"] = "HERBLORE";
    DisciplineCategory["HARVEST"] = "HARVEST";
    DisciplineCategory["NECROMANCY"] = "NECROMANCY";
    DisciplineCategory["BEASTS"] = "BEASTS";
    DisciplineCategory["ESSENCE"] = "ESSENCE";
    DisciplineCategory["SLAYER"] = "SLAYER";
    DisciplineCategory["TRAINING"] = "TRAINING";
})(DisciplineCategory || (DisciplineCategory = {}));
export function disciplineForSmithing() {
    return DisciplineCategory.ARMORY;
}
