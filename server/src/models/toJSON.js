export const toJSONOptions = {
  virtuals: false,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  }
};

export function applyToJSON(schema) {
  schema.set('toJSON', toJSONOptions);
}
