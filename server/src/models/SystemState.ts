import { model, Schema, Document, Model } from 'mongoose';

export interface ISystemState extends Document {
  key: string;
  value?: string;
}

const SystemStateSchema = new Schema<ISystemState>({
  key: { type: String, required: true, unique: true },
  value: { type: String },
});

const SystemState: Model<ISystemState> = model<ISystemState>('system_state', SystemStateSchema);

export default SystemState;
