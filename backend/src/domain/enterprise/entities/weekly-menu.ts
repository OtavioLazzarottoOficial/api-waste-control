import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { Meal } from './meal';

/** 0 = segunda-feira ... 6 = domingo. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeeklyMenuEntryProps {
  weeklyMenuId: UniqueEntityID;
  mealId: UniqueEntityID;
  weekday: Weekday;
  meal?: Meal;
  createdAt: Date;
}

export class WeeklyMenuEntry extends Entity<WeeklyMenuEntryProps> {
  get weeklyMenuId() {
    return this.props.weeklyMenuId;
  }
  get mealId() {
    return this.props.mealId;
  }
  get weekday() {
    return this.props.weekday;
  }
  get meal() {
    return this.props.meal;
  }
  get createdAt() {
    return this.props.createdAt;
  }

  static create(
    props: Optional<WeeklyMenuEntryProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    return new WeeklyMenuEntry(
      { ...props, createdAt: props.createdAt ?? new Date() },
      id,
    );
  }
}

export interface WeeklyMenuProps {
  weekStart: Date;
  title: string | null;
  userId: UniqueEntityID;
  entries: WeeklyMenuEntry[];
  createdAt: Date;
  updatedAt: Date | null;
}

export class WeeklyMenu extends Entity<WeeklyMenuProps> {
  get weekStart() {
    return this.props.weekStart;
  }
  get title() {
    return this.props.title;
  }
  set title(title: string | null) {
    this.props.title = title;
    this.props.updatedAt = new Date();
  }
  get userId() {
    return this.props.userId;
  }
  get entries() {
    return this.props.entries;
  }
  get createdAt() {
    return this.props.createdAt;
  }
  get updatedAt() {
    return this.props.updatedAt;
  }

  /** Data (AAAA-MM-DD, UTC) de um dia do cardápio. */
  dateOf(weekday: Weekday): string {
    const date = new Date(this.weekStart.getTime());
    date.setUTCDate(date.getUTCDate() + weekday);
    return date.toISOString().slice(0, 10);
  }

  static create(
    props: Optional<
      WeeklyMenuProps,
      'createdAt' | 'updatedAt' | 'entries' | 'title'
    >,
    id?: UniqueEntityID,
  ) {
    return new WeeklyMenu(
      {
        ...props,
        title: props.title ?? null,
        entries: props.entries ?? [],
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? null,
      },
      id,
    );
  }
}
