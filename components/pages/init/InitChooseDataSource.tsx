import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Radio, RadioGroup, RadioLabel } from "@/components/ui/radio";
import { Icon } from "@/components/ui/icon"
import { Globe, Link } from "lucide-react-native";
import { Center } from "@/components/ui/center";
import { useEffect, useState } from "react";
import { FormField } from "@/components/custom/FormField";
import { CORE_CONFIG } from "@/adapter/config/core";

interface InitChooseDataSourceProps {
    dataSource: string
    onDataSourceChange: (value: string) => void
}

export const InitChooseDataSource = ({ dataSource, onDataSourceChange }: InitChooseDataSourceProps) => {
    const [selectedOption, setSelectedOption] = useState<"default" | 'custom'>("default");
    const [error, setError] = useState<null | string>(null)
    const checkIfValidUrl = (url: string) => {
        try {
            const parsedUrl = new URL(url);
            if (parsedUrl.protocol !== 'https:') {
                return false;
            }
            if (!parsedUrl.pathname.toLowerCase().endsWith('.zip')) {
                return false;
            }
            return true;
        } catch (_) {
            return false;
        }
    };
    useEffect(() => {
        if (selectedOption === 'default') {
            onDataSourceChange(CORE_CONFIG.pediatricDataZipUrl)
        } else {
            onDataSourceChange('')
        }
    }, [selectedOption])

    useEffect(() => {
        if(dataSource.length === 0) {
            setError("Veillez entrer la source de donnée")
        }
        else if (selectedOption === 'custom' && !checkIfValidUrl(dataSource)) {
            setError('URL invalide');
        } else {
            setError(null)
        }
    }, [dataSource]);

    return <VStack className="w-full px-4 gap-4 items-center ">
        <HStack className="w-full ">
            <Text className="text-typography-primary font-medium text-sm font-h4 ">
                Choisissez votre source de données
            </Text>
        </HStack>
        <RadioGroup value={selectedOption} onChange={setSelectedOption}
            className="w-full flex-row  justify-between gap-4"
        >
            <HStack className={`flex-1 rounded-lg  border-[0.5px]  px-3 py-3 ${selectedOption === "default" ? "border-primary-c_light" : "border-primary-border/10"}`} >
                <Radio value="default" className="flex-1">
                    <VStack className="gap-2 items-center flex-1">
                        <Center>
                            <Icon as={Globe} size="xl" className="text-blue-500 " />
                        </Center>
                        <RadioLabel className="font-body text-sm font-medium text-typography-primary">
                            Par defaut
                        </RadioLabel>
                    </VStack>
                </Radio>

            </HStack>
            <HStack className={`flex-1 rounded-lg  border-[0.5px]  px-3 py-3 ${selectedOption === "custom" ? "border-primary-c_light" : "border-primary-border/10"}`} >
                <Radio value="custom" className="flex-1">
                    <VStack className="gap-2 items-center flex-1">
                        <Center>
                            <Icon as={Link} size="xl" className="text-gray-500 " />
                        </Center>
                        <RadioLabel className="font-body text-sm font-medium text-typography-primary">
                            Personnalisée
                        </RadioLabel>
                    </VStack>
                </Radio>
            </HStack>
        </RadioGroup>

        {
            selectedOption === 'custom' && <HStack>
                <FormField
                    field={{
                        type: 'text',
                        name: 'dataSourceUrl',
                        label: 'URL de la source de données',
                        placeholder: 'https://example.com/data.zip',
                        default: '',
                        isRequire: true,
                    }}
                    error={error || undefined}
                    value={dataSource}
                    onChange={(_, value) => {
                        onDataSourceChange(value);
                    }}
                />
            </HStack>
        }

    </VStack>
};  
