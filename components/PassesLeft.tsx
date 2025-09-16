import React from 'react';
import { View } from 'react-native';

type PassesLeftProps = {
  passesLeft: number;
  maxPasses?: number;
};

export default function PassesLeft({ passesLeft, maxPasses }: PassesLeftProps) {

    const bars = Array.from({ length: maxPasses ?? 0 }, (_, i) => (
        <View
            key={i}
            style={{
                flex: 1,
                marginHorizontal: 2,
                height: 10,
                backgroundColor: i < passesLeft ? 'red' : '#eee',
                borderRadius: 3,
            }}
        />
    ));

    return (
        <View style={{ width: '70%', flexDirection: 'row', alignItems: 'center', marginVertical: 7 }}>
            <View style={{ flex: 1, flexDirection: 'row'}}>
                {bars}
            </View>
        </View>
    );
}
