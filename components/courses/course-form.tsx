"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Trash2, Wand2, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { courseSchema, type CourseInput } from "@/lib/validations/course";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const resolver = zodResolver(courseSchema) as any;
import { Separator } from "@/components/ui/separator";

interface Props {
  defaultValues?: Partial<CourseInput> & { _id?: string };
}

export default function CourseForm({ defaultValues }: Props) {
  const router = useRouter();
  const isEdit = !!defaultValues?._id;
  const [tagInput, setTagInput] = useState("");
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [openModules, setOpenModules] = useState<Record<number, boolean>>({});

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CourseInput>({
    resolver,
    defaultValues: defaultValues ?? { status: "draft", tags: [], modules: [] },
  });

  const tags = watch("tags");
  const title = watch("title");

  const { fields: modules, append: addModule, remove: removeModule } = useFieldArray({ control, name: "modules" });

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setValue("tags", [...tags, t]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => setValue("tags", tags.filter((t) => t !== tag));

  const generateDescription = async () => {
    if (!title) { toast.error("Enter a title first"); return; }
    setGeneratingDesc(true);
    try {
      const res = await fetch("/api/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, tags }),
      });
      if (!res.ok) throw new Error();
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let text = "";
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setValue("description", text);
      }
    } catch {
      toast.error("Failed to generate description");
    } finally {
      setGeneratingDesc(false);
    }
  };

  const onSubmit = async (data: CourseInput) => {
    const url = isEdit ? `/api/courses/${defaultValues?._id}` : "/api/courses";
    const method = isEdit ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) { toast.error(json.error ?? "Failed to save"); return; }
    toast.success(isEdit ? "Course updated" : "Course created");
    router.push(`/dashboard/courses/${json.course.slug}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Basic Info</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input placeholder="e.g. Full-Stack Web Development" {...register("title")} />
            {errors.title && <p className="text-destructive text-sm">{errors.title.message}</p>}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Description</Label>
              <Button type="button" variant="ghost" size="sm" className="gap-1.5 h-7 text-xs" onClick={generateDescription} disabled={generatingDesc}>
                {generatingDesc ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                AI Generate
              </Button>
            </div>
            <Textarea rows={4} placeholder="What will learners achieve?" {...register("description")} />
            {errors.description && <p className="text-destructive text-sm">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select defaultValue={defaultValues?.status ?? "draft"} onValueChange={(v) => setValue("status", String(v) as CourseInput["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Thumbnail URL (optional)</Label>
              <Input placeholder="https://..." {...register("thumbnail")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. React"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
              />
              <Button type="button" variant="outline" onClick={addTag}>Add</Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" className="gap-1 cursor-pointer" onClick={() => removeTag(t)}>
                    {t} ×
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modules */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Modules & Lessons</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addModule({ title: "", order: modules.length, lessons: [] })}
            >
              <Plus className="w-4 h-4 mr-1" /> Add Module
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {modules.length === 0 && (
            <p className="text-muted-foreground text-sm text-center py-4">No modules yet. Add your first module above.</p>
          )}
          {modules.map((mod, mi) => (
            <ModuleBlock
              key={mod.id}
              mi={mi}
              register={register}
              control={control}
              errors={errors}
              open={!!openModules[mi]}
              onToggle={() => setOpenModules((p) => ({ ...p, [mi]: !p[mi] }))}
              onRemove={() => removeModule(mi)}
            />
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEdit ? "Save Changes" : "Create Course"}
        </Button>
      </div>
    </form>
  );
}

function ModuleBlock({ mi, register, control, errors, open, onToggle, onRemove }: {
  mi: number;
  register: ReturnType<typeof useForm<CourseInput>>["register"];
  control: ReturnType<typeof useForm<CourseInput>>["control"];
  errors: ReturnType<typeof useForm<CourseInput>>["formState"]["errors"];
  open: boolean;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const { fields: lessons, append: addLesson, remove: removeLesson } = useFieldArray({
    control,
    name: `modules.${mi}.lessons`,
  });

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 p-3 bg-muted/30">
        <Button type="button" variant="ghost" size="icon" className="w-7 h-7" onClick={onToggle}>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </Button>
        <Input
          placeholder={`Module ${mi + 1} title`}
          className="flex-1 h-8 bg-transparent border-0 p-0 focus-visible:ring-0 font-medium"
          {...register(`modules.${mi}.title`)}
        />
        <Button type="button" variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-destructive" onClick={onRemove}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      {open && (
        <div className="p-3 space-y-3">
          {lessons.map((lesson, li) => (
            <div key={lesson.id} className="border border-border rounded-lg p-3 space-y-2 bg-background">
              <div className="flex items-center gap-2">
                <Input placeholder={`Lesson ${li + 1} title`} className="flex-1 h-8" {...register(`modules.${mi}.lessons.${li}.title`)} />
                <Input type="number" placeholder="Min" className="w-20 h-8" {...register(`modules.${mi}.lessons.${li}.duration`, { valueAsNumber: true })} />
                <Button type="button" variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-destructive shrink-0" onClick={() => removeLesson(li)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Textarea rows={2} placeholder="Lesson content (markdown supported)" className="text-sm" {...register(`modules.${mi}.lessons.${li}.content`)} />
              <Input placeholder="Assignment prompt (optional)" className="h-8 text-sm" {...register(`modules.${mi}.lessons.${li}.assignment`)} />
              <input type="hidden" {...register(`modules.${mi}.lessons.${li}.order`, { value: li, valueAsNumber: true })} />
            </div>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full border border-dashed border-border hover:bg-muted/50"
            onClick={() => addLesson({ title: "", content: "", order: lessons.length, duration: 15, assignment: "" })}
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Lesson
          </Button>
          <Separator />
          <input type="hidden" {...register(`modules.${mi}.order`, { value: mi, valueAsNumber: true })} />
        </div>
      )}
    </div>
  );
}
