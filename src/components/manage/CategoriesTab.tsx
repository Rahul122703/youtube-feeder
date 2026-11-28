"use client";

import AddCategoryForm from "./AddCategoryForm";
import CategoryRow from "./CategoryRow";
import { SortableList } from "./sortable";
import { useToast } from "../ui/Toast";
import { nextColor } from "@/lib/categoryColors";
import { normalizeName, validateCategoryName } from "@/lib/configOps";
import type { ChannelConfig } from "@/hooks/useChannelConfig";

export default function CategoriesTab({ config, focusKey }: { config: ChannelConfig; focusKey?: number }) {
  const toast = useToast();
  const { categories } = config;

  return (
    <div className="space-y-6">
      <AddCategoryForm
        suggestedColor={nextColor(categories.map((c) => c.color))}
        focusKey={focusKey}
        onCreate={(name, color) => {
          const err = validateCategoryName(categories, name);
          if (err) return err;
          config.addCategory(name, color);
          toast({ message: `Created ${normalizeName(name)}. Add channels to it from the Channels tab.` });
          return null;
        }}
      />

      <section aria-labelledby="cat-order">
        <h3 id="cat-order" className="mb-1 px-1 text-sm font-semibold">
          Your categories
        </h3>
        <p className="mb-3 px-1 text-xs text-muted">
          The order here is the order on the homepage. Tap a name to rename it, or the dot to change its colour.
        </p>

        {categories.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-3 py-6 text-center text-sm text-muted">
            No categories. Create one above.
          </p>
        ) : (
          <SortableList
            id="dnd-categories"
            label="Categories in display order"
            ids={categories.map((c) => c.id)}
            onReorder={config.reorderCategories}
          >
            {categories.map((category, i) => (
              <CategoryRow
                key={category.id}
                category={category}
                index={i}
                total={categories.length}
                onRename={(name) => {
                  const err = validateCategoryName(categories, name, category.id);
                  if (!err) config.renameCategory(category.id, name);
                  return err;
                }}
                onRecolor={(c) => config.recolorCategory(category.id, c)}
                onMove={(to) => config.reorderCategories(i, to)}
                onDelete={() => {
                  const snapshot = categories;
                  const n = category.channels.length;
                  config.removeCategory(category.id);
                  toast({
                    message: n
                      ? `Deleted ${category.name} and its ${n} channel${n === 1 ? "" : "s"}.`
                      : `Deleted ${category.name}.`,
                    actionLabel: "Undo",
                    onAction: () => config.replaceAll(snapshot),
                  });
                }}
              />
            ))}
          </SortableList>
        )}
      </section>
    </div>
  );
}
