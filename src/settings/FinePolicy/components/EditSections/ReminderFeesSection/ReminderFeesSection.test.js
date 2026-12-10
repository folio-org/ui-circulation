import { render } from '@folio/jest-config-stripes/testing-library/react';

import ReminderFeesSection from './ReminderFeesSection';

describe('ReminderFeesSection', () => {
  it('renders reminder fees section', () => {
    const policy = {
      reminderFeesPolicy: {
        reminderSchedule: [],
      },
    };

    const { getByTestId } = render(
      <ReminderFeesSection
        policy={policy}
        noticeTemplates={[]}
        blockTemplates={[]}
        change={jest.fn()}
      />
    );

    expect(getByTestId('editReminderFeesTestId')).toBeInTheDocument();
  });
});
