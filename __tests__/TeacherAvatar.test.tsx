import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Image, Text } from 'react-native';

import { TeacherAvatar } from '../src/teachers/components/UI';

test('renders a teacher photo and falls back to initials when it fails', async () => {
    let tree!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <TeacherAvatar
                name="Alex Brown"
                photoUrl="https://school.example/storage/employee/alex.jpg"
                size={46}
                borderRadius={16}
                fontSize={14}
            />,
        );
    });

    expect(tree.root.findByType(Image).props.source).toEqual({
        uri: 'https://school.example/storage/employee/alex.jpg',
    });

    await ReactTestRenderer.act(() => {
        tree.root.findByType(Image).props.onError();
    });

    expect(tree.root.findAllByType(Image)).toHaveLength(0);
    expect(tree.root.findByType(Text).props.children).toBe('AB');
});

test('shows initials when the teacher has no photo URL', async () => {
    let tree!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <TeacherAvatar
                name="Alex Brown"
                photoUrl={null}
                size={46}
                borderRadius={16}
                fontSize={14}
            />,
        );
    });

    expect(tree.root.findAllByType(Image)).toHaveLength(0);
    expect(tree.root.findByType(Text).props.children).toBe('AB');
});
